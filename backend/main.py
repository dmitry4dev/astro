from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import swisseph as swe
from timezonefinder import TimezoneFinder
import pytz
from datetime import datetime, timedelta
import uuid
import json
import os
from typing import Optional

app = FastAPI(title="Astrological Engine API", version="2.0.0")

# === Константы и символы ===
PLANET_CONSTANTS = {
    "Sun": swe.SUN,
    "Moon": swe.MOON,
    "Mercury": swe.MERCURY,
    "Venus": swe.VENUS,
    "Mars": swe.MARS,
    "Jupiter": swe.JUPITER,
    "Saturn": swe.SATURN,
    "Uranus": swe.URANUS,
    "Neptune": swe.NEPTUNE,
    "Pluto": swe.PLUTO,
    "North Node": swe.TRUE_NODE,
    "South Node": swe.TRUE_NODE
}

ZODIAC_SIGNS = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
]

SIGN_SYMBOLS = {
    "Aries": "♈", "Taurus": "♉", "Gemini": "♊", "Cancer": "♋",
    "Leo": "♌", "Virgo": "♍", "Libra": "♎", "Scorpio": "♏",
    "Sagittarius": "♐", "Capricorn": "♑", "Aquarius": "♒", "Pisces": "♓"
}

PLANET_SYMBOLS = {
    "Sun": "☉", "Moon": "☽", "Mercury": "☿", "Venus": "♀", "Mars": "♂",
    "Jupiter": "♃", "Saturn": "♄", "Uranus": "♅", "Neptune": "♆",
    "Pluto": "♇", "North Node": "☊", "South Node": "☋"
}

# --- Коды знаков как в swetest.txt ---
SIGN_CODES = {
    "Aries": ";", "Taurus": "<", "Gemini": "=", "Cancer": ">",
    "Leo": "?", "Virgo": "@", "Libra": "A", "Scorpio": "B",
    "Sagittarius": "C", "Capricorn": "D", "Aquarius": "E", "Pisces": "F"
}

# === CORS ===
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3009",
        "http://127.0.0.1:3009",
        "https://astro.tech-tonic.ru"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === Модели запросов ===
class ChartRequest(BaseModel):
    date: str
    time: str
    lat: float
    lon: float
    tz: Optional[str] = None

class ShareRequest(BaseModel):
    chart_data: dict
    title: Optional[str] = None
    description: Optional[str] = None

# === Работа с файлами ===
CHARTS_DIR = "saved_charts"
os.makedirs(CHARTS_DIR, exist_ok=True)

def save_chart(chart_id: str, chart_data: dict, title: str = None, description: str = None):
    info = {
        "id": chart_id,
        "title": title or f"Натальная карта от {datetime.now().strftime('%d.%m.%Y %H:%M')}",
        "description": description or "",
        "created_at": datetime.now().isoformat(),
        "chart_data": chart_data
    }
    path = os.path.join(CHARTS_DIR, f"{chart_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(info, f, ensure_ascii=False, indent=2)
    return info

def load_chart(chart_id: str):
    path = os.path.join(CHARTS_DIR, f"{chart_id}.json")
    if not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

# === Вспомогательные функции ===
def auto_timezone(lat, lon, date_str):
    tf = TimezoneFinder()
    tz_name = tf.timezone_at(lat=lat, lng=lon)
    if not tz_name:
        return "+00:00"
    tz = pytz.timezone(tz_name)
    dt = datetime.fromisoformat(date_str)
    offset = tz.utcoffset(dt)
    hours = int(offset.total_seconds() // 3600)
    minutes = int((offset.total_seconds() % 3600) // 60)
    return f"{hours:+03d}:{minutes:02d}"

def datetime_to_jd(date_str, time_str, tz_str):
    year, month, day = map(int, date_str.split("-"))
    hour, minute = map(int, time_str.split(":"))
    dt_local = datetime(year, month, day, hour, minute)
    sign = 1 if tz_str.startswith("+") else -1
    h_off = int(tz_str[1:3])
    m_off = int(tz_str[4:6]) if len(tz_str) > 4 else 0
    offset = timedelta(hours=h_off * sign, minutes=m_off * sign)
    dt_utc = dt_local - offset
    jd = swe.julday(
        dt_utc.year,
        dt_utc.month,
        dt_utc.day,
        dt_utc.hour + dt_utc.minute / 60.0,
        swe.GREG_CAL,
    )
    return jd

def longitude_to_sign(lon):
    return ZODIAC_SIGNS[int(lon // 30)]

def format_longitude_swisseph(lon: float) -> str:
    """Возвращает координату как в swetest.txt"""
    sign_name = longitude_to_sign(lon)
    code = SIGN_CODES[sign_name]
    deg_in_sign = lon % 30
    d = int(deg_in_sign)
    m = int((deg_in_sign - d) * 60)
    s = round(((deg_in_sign - d) * 60 - m) * 60)
    return f"{d:02d}°{m:02d}′{s:02d}″ {code}"

def get_planet_position(name, jd):
    code = PLANET_CONSTANTS[name]
    xx, ret = swe.calc_ut(jd, code, swe.FLG_SWIEPH | swe.FLG_SPEED)
    if ret < 0:
        return None
    lon, lat, speed = xx[0], xx[1], xx[3]
    if name == "South Node":
        lon = (lon + 180) % 360
    return {"lon": lon, "lat": lat, "speed": speed, "retrograde": speed < 0}

def get_houses(jd, lat, lon):
    swe.set_topo(lon, lat, 0)
    cusps, ascmc = swe.houses(jd, lat, lon, b"P")
    houses = {}
    for i in range(12):
        cusp = cusps[i]
        sign = longitude_to_sign(cusp)
        abs_lon = cusp % 360  # абсолютная долгота 0–360
        houses[f"House{i+1}"] = {
            "lon": cusp,
            "lon_abs": round(abs_lon, 2),  # абсолютная долгота для фронтенда
            "sign": sign,
            "sign_symbol": SIGN_SYMBOLS[sign],
            "lon_formatted": format_longitude_swisseph(cusp),
        }
    
    asc_lon = ascmc[0]
    asc_abs_lon = asc_lon % 360
    houses["Ascendant"] = {
        "lon": asc_lon,
        "lon_abs": round(asc_abs_lon, 2),
        "sign": longitude_to_sign(asc_lon),
        "sign_symbol": SIGN_SYMBOLS[longitude_to_sign(asc_lon)],
        "lon_formatted": format_longitude_swisseph(asc_lon),
    }
    
    mc_lon = ascmc[1]
    mc_abs_lon = mc_lon % 360
    houses["Midheaven"] = {
        "lon": mc_lon,
        "lon_abs": round(mc_abs_lon, 2),
        "sign": longitude_to_sign(mc_lon),
        "sign_symbol": SIGN_SYMBOLS[longitude_to_sign(mc_lon)],
        "lon_formatted": format_longitude_swisseph(mc_lon),
    }
    return houses

def get_planet_house(lon, houses):
    cusps = [(i, houses[f"House{i}"]["lon"]) for i in range(1, 13)]
    cusps.sort(key=lambda x: x[1])
    for i, (num, cusp) in enumerate(cusps):
        next_cusp = cusps[(i + 1) % 12][1]
        if next_cusp < cusp:
            if lon >= cusp or lon < next_cusp:
                return num
        else:
            if cusp <= lon < next_cusp:
                return num
    return 1

# === Эндпоинты ===
@app.get("/")
def root():
    return {"message": "Astrological Engine API (Swiss Ephemeris)", "version": "2.0.0"}

@app.get("/chart")
def get_chart(date: str, time: str, lat: float, lon: float, tz: Optional[str] = None):
    try:
        if not tz:
            tz = auto_timezone(lat, lon, date)
        jd = datetime_to_jd(date, time, tz)

        houses = get_houses(jd, lat, lon)

        planets = {}
        for name in PLANET_CONSTANTS.keys():
            p = get_planet_position(name, jd)
            if not p:
                continue
            sign = longitude_to_sign(p["lon"])
            house = get_planet_house(p["lon"], houses)
            lon_in_sign = p["lon"] % 30

            abs_lon = p["lon"] % 360  # абсолютная долгота 0–360

            planets[name] = {
                "name": name,
                "symbol": PLANET_SYMBOLS[name],
                "sign": sign,
                "sign_symbol": SIGN_SYMBOLS[sign],
                "lon": round(abs_lon % 30, 2),            # долгота в знаке (0–30)
                "lon_abs": round(abs_lon, 2),             # абсолютная долгота (0–360)
                "lat": round(p["lat"], 2),
                "lon_formatted": format_longitude_swisseph(p["lon"]),
                "lat_formatted": f"{p['lat']:+.2f}°",
                "house": house,
                "speed": round(p["speed"], 2),
                "retrograde": p["retrograde"],
                "retrograde_symbol": "R" if p["retrograde"] else "",
            }

        # Аспекты
        aspects = []
        names = list(planets.keys())
        for i, p1 in enumerate(names):
            for p2 in names[i + 1 :]:
                # Используем абсолютную долготу для вычисления аспектов
                a1, a2 = planets[p1]["lon_abs"], planets[p2]["lon_abs"]
                
                # Нормализуем углы к диапазону 0-360
                a1 = a1 % 360
                a2 = a2 % 360
                
                # Вычисляем кратчайшее расстояние
                diff = abs(a1 - a2)
                if diff > 180:
                    diff = 360 - diff
                
                # Debug: выводим разницу  
                print(f"Aspect check: {p1} (lon={a1}°) - {p2} (lon={a2}°) = diff {diff}°")
                
                # Находим наиболее точный аспект
                best_aspect = None
                best_orb = 999
                
                for aspect, exact in [
                    ("Conjunction", 0),
                    ("Sextile", 60),
                    ("Square", 90),
                    ("Trine", 120),
                    ("Opposition", 180),
                ]:
                    orb = abs(diff - exact)
                    if orb <= 8 and orb < best_orb:
                        best_orb = orb
                        best_aspect = aspect
                    print(f"  {aspect}: orb={orb}° (exact={exact}°)")
                
                print(f"  >>> Best aspect: {best_aspect} with orb {best_orb}°")
                
                # Добавляем только лучший аспект
                if best_aspect:
                    aspects.append(
                        {"p1": p1, "p2": p2, "type": best_aspect, "orb": round(best_orb, 2)}
                    )

        chart = {
            "date": date,
            "time": time,
            "location": {"lat": lat, "lon": lon, "lon_abs": round(lon % 360, 2), "tz": tz},
            "planets": planets,
            "houses": houses,
            "aspects": aspects,
            "angles": {
                "Ascendant": houses["Ascendant"],
                "Midheaven": houses["Midheaven"],
            },
            "chart_type": "natal",
        }
        return chart

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/share")
def share_chart(req: ShareRequest):
    chart_id = str(uuid.uuid4())
    info = save_chart(chart_id, req.chart_data, req.title, req.description)
    return {
        "success": True,
        "chart_id": chart_id,
        "share_url": f"/shared/{chart_id}",
        "chart_info": info,
    }

@app.get("/shared/{chart_id}")
def get_shared(chart_id: str):
    data = load_chart(chart_id)
    if not data:
        raise HTTPException(status_code=404, detail="Карта не найдена")
    return data

@app.get("/health")
def health():
    return {"status": "healthy"}

# === Запуск ===
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
