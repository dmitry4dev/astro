import React from 'react';

const ChartData = ({ data }) => {
  if (!data) return null;

  const getSignEmoji = (sign) => {
    const signEmojis = {
      'Aries': '♈',
      'Taurus': '♉',
      'Gemini': '♊',
      'Cancer': '♋',
      'Leo': '♌',
      'Virgo': '♍',
      'Libra': '♎',
      'Scorpio': '♏',
      'Sagittarius': '♐',
      'Capricorn': '♑',
      'Aquarius': '♒',
      'Pisces': '♓'
    };
    return signEmojis[sign] || sign;
  };

  const getSignName = (sign) => {
    const signNames = {
      'Aries': 'Овен',
      'Taurus': 'Телец',
      'Gemini': 'Близнецы',
      'Cancer': 'Рак',
      'Leo': 'Лев',
      'Virgo': 'Дева',
      'Libra': 'Весы',
      'Scorpio': 'Скорпион',
      'Sagittarius': 'Стрелец',
      'Capricorn': 'Козерог',
      'Aquarius': 'Водолей',
      'Pisces': 'Рыбы'
    };
    return signNames[sign] || sign;
  };

  const getPlanetName = (planetName) => {
    const planetNames = {
      'Sun': 'Солнце',
      'Moon': 'Луна',
      'Mercury': 'Меркурий',
      'Venus': 'Венера',
      'Mars': 'Марс',
      'Jupiter': 'Юпитер',
      'Saturn': 'Сатурн',
      'Uranus': 'Уран',
      'Neptune': 'Нептун',
      'Pluto': 'Плутон',
      'North Node': 'Северный Узел',
      'South Node': 'Южный Узел'
    };
    return planetNames[planetName] || planetName;
  };

  const getAspectName = (aspectType) => {
    const aspectNames = {
      'Conjunction': 'Соединение',
      'Opposition': 'Оппозиция',
      'Trine': 'Трин',
      'Square': 'Квадрат',
      'Sextile': 'Секстиль'
    };
    return aspectNames[aspectType] || aspectType;
  };

  const getHouseName = (houseKey) => {
    const houseNames = {
      'House1': '1',
      'House2': '2',
      'House3': '3',
      'House4': '4',
      'House5': '5',
      'House6': '6',
      'House7': '7',
      'House8': '8',
      'House9': '9',
      'House10': '10',
      'House11': '11',
      'House12': '12',
      'Ascendant': 'ASC',
      'Midheaven': 'MC'
    };
    return houseNames[houseKey] || houseKey;
  };

  const getAspectEmoji = (aspect) => {
    const aspectEmojis = {
      'Conjunction': '☌',
      'Opposition': '☍',
      'Trine': '△',
      'Square': '□',
      'Sextile': '⚹',
      'Semi-Sextile': '⚺',
      'Semi-Square': '⚻',
      'Sesquiquadrate': '⚼',
      'Quincunx': '⚻',
      'Quintile': '⚼',
      'Bi-Quintile': '⚽'
    };
    return aspectEmojis[aspect] || aspect;
  };

  return (
    <div>
      <h2>📊 Детальные данные карты</h2>
      
      {/* Планеты */}
      <div className="data-section chart-data-item">
        <h3>🪐 Планеты</h3>
        <div className="planet-list">
          {Object.entries(data.planets).map(([name, planet], index) => (
            <div key={name} className="planet-item" style={{ animationDelay: `${index * 0.1}s` }}>
              <strong>{getPlanetName(name)}</strong><br />
              {getSignEmoji(planet.sign)} {getSignName(planet.sign)}<br />
              {planet.lon_formatted}<br />
              {planet.house !== undefined && `Дом: ${planet.house}`}<br />
              {planet.retrograde && <span className="retrograde">🔴 Ретроградная</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Дома */}
      <div className="data-section chart-data-item">
        <h3>🏠 Дома</h3>
        <div className="house-grid">
          {Object.entries(data.houses).map(([number, house], index) => (
            <div key={number} className="house-item" style={{ animationDelay: `${index * 0.1}s` }}>
              <h4>{getHouseName(number)} дом</h4>
              {getSignEmoji(house.sign)} {getSignName(house.sign)}<br />
              {house.lon_formatted}
            </div>
          ))}
        </div>
      </div>

      {/* Углы */}
      {data.angles && (
        <div className="data-section chart-data-item">
          <h3>📐 Углы карты</h3>
          <div className="planet-list">
            {Object.entries(data.angles).map(([name, angle], index) => (
              <div key={name} className="planet-item" style={{ animationDelay: `${index * 0.1}s` }}>
                <strong>{getHouseName(name)}</strong><br />
                {getSignEmoji(angle.sign)} {getSignName(angle.sign)}<br />
                {angle.lon_formatted}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Аспекты */}
      {data.aspects && data.aspects.length > 0 && (
        <div className="data-section chart-data-item">
          <h3>🔗 Аспекты</h3>
          <div className="aspect-list">
            {data.aspects.map((aspect, index) => (
              <div key={index} className="aspect-item" style={{ animationDelay: `${index * 0.05}s` }}>
                <strong>{getPlanetName(aspect.p1)}</strong> {getAspectEmoji(aspect.type)} <strong>{getPlanetName(aspect.p2)}</strong><br />
                {getAspectName(aspect.type)}<br />
                Орб: {aspect.orb}°
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Информация о карте */}
      <div className="data-section chart-data-item">
        <h3>ℹ️ Информация о карте</h3>
        <div className="planet-item">
          <strong>Дата рождения:</strong> {data.date}<br />
          <strong>Время рождения:</strong> {data.time}<br />
          <strong>Место рождения:</strong> {data.location.lat}°N, {data.location.lon}°E<br />
          <strong>Часовой пояс:</strong> {data.location.tz}<br />
          <strong>Тип карты:</strong> {data.chart_type}
        </div>
      </div>
    </div>
  );
};

export default ChartData;
