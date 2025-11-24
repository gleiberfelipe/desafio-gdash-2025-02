package main

import (
  "encoding/json"
  "fmt"
  "log"
  "net/http"
  "bytes"
  "os"
  "github.com/streadway/amqp"
)

type WeatherMsg struct {
  Timestamp string                 `json:"timestamp"`
  Lat float64                     `json:"lat"`
  Lon float64                     `json:"lon"`
  Source string                   `json:"source"`
  Temperature *float64            `json:"temperature,omitempty"`
  Humidity *float64               `json:"humidity,omitempty"`
  WindSpeed *float64              `json:"windSpeed,omitempty"`
  Raw map[string]interface{}      `json:"raw,omitempty"`
}

func failOnError(err error, msg string) {
  if err != nil {
    log.Fatalf("%s: %s", msg, err)
  }
}

func main() {
  rabbitUrl := os.Getenv("RABBITMQ_URL")
  apiUrl := os.Getenv("API_URL")
  apiKey := os.Getenv("API_KEY")

  conn, err := amqp.Dial(rabbitUrl)
  failOnError(err, "Failed to connect to RabbitMQ")
  defer conn.Close()

  ch, err := conn.Channel()
  failOnError(err, "Failed to open a channel")
  defer ch.Close()

  q, err := ch.QueueDeclare("weather_queue", true, false, false, false, nil)
  failOnError(err, "Failed to declare queue")

  msgs, err := ch.Consume(q.Name, "", false, false, false, false, nil)
  failOnError(err, "Failed to register a consumer")

  forever := make(chan bool)

  go func() {
    for d := range msgs {
      var msg WeatherMsg
      if err := json.Unmarshal(d.Body, &msg); err != nil {
        log.Println("Invalid message:", err)
        d.Ack(false)
        continue
      }

      body, _ := json.Marshal(msg)
      req, _ := http.NewRequest("POST", fmt.Sprintf("%s/weather", apiUrl), bytes.NewBuffer(body))
      req.Header.Set("Content-Type", "application/json")
      if apiKey != "" {
        req.Header.Set("x-api-key", apiKey)
      }
      resp, err := http.DefaultClient.Do(req)
      if err != nil {
        log.Println("Error posting to API:", err)
        d.Nack(false, true)
        continue
      }
      resp.Body.Close()
      if resp.StatusCode >= 200 && resp.StatusCode < 300 {
        d.Ack(false)
        log.Println("Processed message:", msg.Timestamp)
      } else {
        log.Println("API returned status:", resp.Status)
        d.Nack(false, true)
      }
    }
  }()

  log.Println("Worker running, waiting for messages...")
  <-forever
}
