import os, time, json, requests
import pika
from datetime import datetime

RABBITMQ_URL = os.getenv("RABBITMQ_URL", "amqp://rabbit:rabbit@rabbitmq:5672/")
LAT = os.getenv("CITY_LAT")
LON = os.getenv("CITY_LON")
INTERVAL = int(os.getenv("INTERVAL_SECONDS", "900"))

def fetch_open_meteo(lat, lon):
    url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true"
    r = requests.get(url, timeout=10)
    r.raise_for_status()
    return r.json()

def publish(msg):
    params = pika.URLParameters(RABBITMQ_URL)
    conn = pika.BlockingConnection(params)
    ch = conn.channel()
    ch.queue_declare(queue='weather_queue', durable=True)
    ch.basic_publish(
        exchange='',
        routing_key='weather_queue',
        body=json.dumps(msg),
        properties=pika.BasicProperties(delivery_mode=2),
    )
    conn.close()

def main():
    if not LAT or not LON:
        raise Exception("CITY_LAT and CITY_LON must be set")
    while True:
        try:
            data = fetch_open_meteo(LAT, LON)
            cw = data.get("current_weather", {})
            msg = {
                "timestamp": datetime.utcnow().isoformat(),
                "lat": float(LAT),
                "lon": float(LON),
                "source": "open-meteo",
                "temperature": cw.get("temperature"),
                "windSpeed": cw.get("windspeed"),
                "raw": data
            }
            publish(msg)
            print("Published:", msg["timestamp"])
        except Exception as e:
            print("Collector error:", e)
        time.sleep(INTERVAL)

if __name__ == "__main__":
    main()
