import React, { useEffect, useRef } from 'react';

const NatalChart = ({ data }) => {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    // Очищаем предыдущий контент
    chartRef.current.innerHTML = '';

    // Создаем SVG элемент для отображения карты
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '800');
    svg.setAttribute('height', '800');
    svg.setAttribute('viewBox', '0 0 800 800');
    svg.style.border = '3px solid #667eea';
    svg.style.borderRadius = '50%';
    svg.style.background = 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)';

    // Создаем tooltip элемент
    const tooltip = document.createElement('div');
    tooltip.style.position = 'absolute';
    tooltip.style.background = 'rgba(0, 0, 0, 0.9)';
    tooltip.style.color = 'white';
    tooltip.style.padding = '10px';
    tooltip.style.borderRadius = '8px';
    tooltip.style.fontSize = '12px';
    tooltip.style.fontFamily = 'Arial, sans-serif';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.zIndex = '1000';
    tooltip.style.display = 'none';
    tooltip.style.maxWidth = '250px';
    tooltip.style.boxShadow = '0 4px 8px rgba(0,0,0,0.3)';
    document.body.appendChild(tooltip);

    // Центр круга
    const centerX = 400;
    const centerY = 400;
    const radius = 350;

    // Словари для переводов
    const planetNamesRu = {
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
      'South Node': 'Южный Узел',
      'Syzygy': 'Сизигия',
      'Pars Fortuna': 'Парс Фортуна'
    };

    const signNamesRu = {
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

    const aspectNamesRu = {
      'Conjunction': 'Соединение',
      'Opposition': 'Оппозиция',
      'Trine': 'Трин',
      'Square': 'Квадрат',
      'Sextile': 'Секстиль'
    };

    // Функция для преобразования долготы в координаты
    const getCoordinates = (longitude) => {
      // В астрологии 0° = Овен (восток), но в математике 0° = восток
      // Повернуто на +180° против часовой стрелки (отзеркалено)
      const angle = -(longitude + 180) * (Math.PI / 180);
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      return { x, y };
    };

    // Функции для tooltip
    const showTooltip = (event, content) => {
      tooltip.innerHTML = content;
      tooltip.style.display = 'block';
      tooltip.style.left = (event.pageX + 10) + 'px';
      tooltip.style.top = (event.pageY - 10) + 'px';
    };

    const hideTooltip = () => {
      tooltip.style.display = 'none';
    };

    // Функция для получения описания дома
    const getHouseDescription = (houseNumber) => {
      const descriptions = {
        '1': 'Личность, внешность, характер',
        '2': 'Деньги, ценности, таланты',
        '3': 'Общение, братья/сестры, обучение',
        '4': 'Дом, семья, корни',
        '5': 'Творчество, дети, романтика',
        '6': 'Работа, здоровье, служение',
        '7': 'Партнерство, брак, отношения',
        '8': 'Трансформация, секс, чужие деньги',
        '9': 'Философия, путешествия, высшее образование',
        '10': 'Карьера, репутация, цели',
        '11': 'Друзья, мечты, коллективы',
        '12': 'Подсознание, тайны, изоляция'
      };
      return descriptions[houseNumber] || 'Астрологический дом';
    };

    // Функция для получения описания аспекта
    const getAspectDescription = (aspectType) => {
      const descriptions = {
        'Conjunction': 'Соединение (0°) - Сильное влияние, слияние энергий',
        'Opposition': 'Оппозиция (180°) - Напряжение, полярность',
        'Trine': 'Трин (120°) - Гармония, легкость, талант',
        'Square': 'Квадрат (90°) - Вызов, конфликт, развитие',
        'Sextile': 'Секстиль (60°) - Возможности, сотрудничество'
      };
      return descriptions[aspectType] || 'Астрологический аспект';
    };

    // Функция для получения описания знака зодиака
    const getZodiacDescription = (signName) => {
      const descriptions = {
        'Овен': 'Огонь, кардинальный. Лидерство, инициатива, импульсивность',
        'Телец': 'Земля, фиксированный. Стабильность, материальность, упрямство',
        'Близнецы': 'Воздух, мутабельный. Общение, любознательность, переменчивость',
        'Рак': 'Вода, кардинальный. Эмоции, семья, защита, интуиция',
        'Лев': 'Огонь, фиксированный. Творчество, гордость, щедрость, драматизм',
        'Дева': 'Земля, мутабельный. Анализ, служение, перфекционизм, практичность',
        'Весы': 'Воздух, кардинальный. Гармония, партнерство, справедливость, дипломатия',
        'Скорпион': 'Вода, фиксированный. Трансформация, страсть, тайны, интенсивность',
        'Стрелец': 'Огонь, мутабельный. Философия, путешествия, оптимизм, свобода',
        'Козерог': 'Земля, кардинальный. Амбиции, дисциплина, ответственность, традиции',
        'Водолей': 'Воздух, фиксированный. Инновации, дружба, независимость, гуманизм',
        'Рыбы': 'Вода, мутабельный. Интуиция, сострадание, творчество, духовность'
      };
      return descriptions[signName] || 'Знак зодиака';
    };

    // Рисуем внешний круг
    const outerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    outerCircle.setAttribute('cx', centerX);
    outerCircle.setAttribute('cy', centerY);
    outerCircle.setAttribute('r', radius);
    outerCircle.setAttribute('fill', 'none');
    outerCircle.setAttribute('stroke', '#333');
    outerCircle.setAttribute('stroke-width', '3');
    svg.appendChild(outerCircle);

    // Рисуем средний круг
    const middleCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    middleCircle.setAttribute('cx', centerX);
    middleCircle.setAttribute('cy', centerY);
    middleCircle.setAttribute('r', radius - 60);
    middleCircle.setAttribute('fill', 'none');
    middleCircle.setAttribute('stroke', '#666');
    middleCircle.setAttribute('stroke-width', '2');
    svg.appendChild(middleCircle);

    // Рисуем внутренний круг
    const innerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    innerCircle.setAttribute('cx', centerX);
    innerCircle.setAttribute('cy', centerY);
    innerCircle.setAttribute('r', radius - 120);
    innerCircle.setAttribute('fill', 'none');
    innerCircle.setAttribute('stroke', '#999');
    innerCircle.setAttribute('stroke-width', '1');
    svg.appendChild(innerCircle);

    // Рисуем градусы (каждые 30 градусов)
    for (let i = 0; i < 360; i += 30) {
      const angle = -(i + 180) * (Math.PI / 180);
      const x1 = centerX + (radius - 10) * Math.cos(angle);
      const y1 = centerY + (radius - 10) * Math.sin(angle);
      const x2 = centerX + radius * Math.cos(angle);
      const y2 = centerY + radius * Math.sin(angle);
      
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      line.setAttribute('stroke', '#333');
      line.setAttribute('stroke-width', '2');
      svg.appendChild(line);
    }

    // Рисуем мелкие деления (каждые 10 градусов)
    for (let i = 0; i < 360; i += 10) {
      if (i % 30 === 0) continue; // Пропускаем основные деления
      const angle = -(i + 180) * (Math.PI / 180);
      const x1 = centerX + (radius - 5) * Math.cos(angle);
      const y1 = centerY + (radius - 5) * Math.sin(angle);
      const x2 = centerX + radius * Math.cos(angle);
      const y2 = centerY + radius * Math.sin(angle);
      
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      line.setAttribute('stroke', '#666');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    }

    // Рисуем линии домов
    if (data.houses) {
      console.log('All houses:', data.houses);
      Object.entries(data.houses).forEach(([houseId, house]) => {
        // Пропускаем Ascendant и Midheaven, они уже обработаны как углы
        if (houseId === 'Ascendant' || houseId === 'Midheaven') return;
        
        // Используем lon_abs если есть, иначе lon
        const longitude = (house.lon_abs !== undefined && !isNaN(house.lon_abs)) ? house.lon_abs : house.lon;
        console.log(`House ${houseId}: lon_abs=${house.lon_abs}, lon=${house.lon}, using=${longitude}`);
        const coords = getCoordinates(longitude);
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', centerX);
        line.setAttribute('y1', centerY);
        line.setAttribute('x2', coords.x);
        line.setAttribute('y2', coords.y);
        line.setAttribute('stroke', '#667eea');
        line.setAttribute('stroke-width', '2');
        line.style.cursor = 'pointer';
        line.style.pointerEvents = 'stroke'; // Делаем линию кликабельной
        line.style.zIndex = '1';
        
        // Добавляем tooltip для дома
        const houseNumber = houseId.replace('House', '');
        const signNameRu = signNamesRu[house.sign] || house.sign;
        const houseTooltip = `
          <div style="font-weight: bold; margin-bottom: 5px;">${houseNumber} дом</div>
          <div>Знак: ${signNameRu}</div>
          <div>Куспид: ${house.lon_formatted}</div>
          <div style="margin-top: 5px; font-size: 10px; color: #ccc;">
            ${getHouseDescription(houseNumber)}
          </div>
        `;
        
        line.addEventListener('mouseenter', (e) => showTooltip(e, houseTooltip));
        line.addEventListener('mouseleave', hideTooltip);
        
        svg.appendChild(line);

        // Рисуем маркер дома (небольшой ромб)
        const houseMarker = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        const points = [
          `${coords.x},${coords.y - 15}`,  // верх
          `${coords.x + 10},${coords.y}`,  // право
          `${coords.x},${coords.y + 15}`,  // низ
          `${coords.x - 10},${coords.y}`   // лево
        ].join(' ');
        houseMarker.setAttribute('points', points);
        houseMarker.setAttribute('fill', '#667eea');
        houseMarker.setAttribute('stroke', '#333');
        houseMarker.setAttribute('stroke-width', '2');
        houseMarker.style.cursor = 'pointer';
        
        // Добавляем tooltip для маркера
        houseMarker.addEventListener('mouseenter', (e) => showTooltip(e, houseTooltip));
        houseMarker.addEventListener('mouseleave', hideTooltip);
        
        svg.appendChild(houseMarker);

        // Подписи домов с градусами
        const labelX = coords.x + (coords.x - centerX) * 0.15;
        const labelY = coords.y + (coords.y - centerY) * 0.15;
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', labelX);
        text.setAttribute('y', labelY);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('font-size', '14');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#667eea');
        text.textContent = `${houseNumber}H`;
        text.style.pointerEvents = 'none';
        svg.appendChild(text);
      });
    }

    // Рисуем аспекты РАНЬШЕ планет, чтобы линии были под кружками
    if (data.aspects) {
      console.log('All aspects data:', JSON.stringify(data.aspects, null, 2));
      
      const aspectColors = {
        'Conjunction': '#FF0000',
        'Opposition': '#0000FF',
        'Trine': '#00FF00',
        'Square': '#FF8000',
        'Sextile': '#8000FF'
      };

      // Вспомогательная функция: точки правильного многоугольника
      const createPolygonPoints = (cx, cy, sides, r, rotationRad = 0) => {
        const pts = [];
        for (let i = 0; i < sides; i++) {
          const theta = rotationRad + (i * 2 * Math.PI) / sides;
          const px = cx + r * Math.cos(theta);
          const py = cy + r * Math.sin(theta);
          pts.push(`${px},${py}`);
        }
        return pts.join(' ');
      };

      data.aspects.forEach((aspect) => {
        const planet1 = data.planets[aspect.p1];
        const planet2 = data.planets[aspect.p2];
        
        if (planet1 && planet2) {
          const p1Longitude = planet1.lon_abs !== undefined ? planet1.lon_abs : planet1.lon;
          const p2Longitude = planet2.lon_abs !== undefined ? planet2.lon_abs : planet2.lon;
          const coords1 = getCoordinates(p1Longitude);
          const coords2 = getCoordinates(p2Longitude);
          
          console.log(`Aspect ${aspect.type}: color=${aspectColors[aspect.type]}`);
          
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', coords1.x);
          line.setAttribute('y1', coords1.y);
          line.setAttribute('x2', coords2.x);
          line.setAttribute('y2', coords2.y);
          
          // Устанавливаем цвет через setAttribute и style
          const aspectColor = aspectColors[aspect.type] || '#999';
          console.log(`Setting stroke for ${aspect.type} to ${aspectColor}`);
          line.setAttribute('stroke', aspectColor);
          line.style.stroke = aspectColor;
          line.setAttribute('stroke-width', '2');
          line.style.strokeWidth = '2';
          line.setAttribute('stroke-dasharray', aspect.type === 'Opposition' ? '5,5' : 'none');
          line.style.strokeDasharray = aspect.type === 'Opposition' ? '5,5' : 'none';
          line.setAttribute('opacity', '0.7');
          line.style.opacity = '0.7';
          line.style.cursor = 'pointer';
          
          // Добавляем tooltip для аспекта
          const aspectTooltip = `
            <div style="font-weight: bold; margin-bottom: 5px;">${aspectNamesRu[aspect.type] || aspect.type}</div>
            <div>${planetNamesRu[aspect.p1] || aspect.p1} ↔ ${planetNamesRu[aspect.p2] || aspect.p2}</div>
            <div>Орб: ${aspect.orb}°</div>
            <div style="margin-top: 5px; font-size: 10px; color: #ccc;">
              ${getAspectDescription(aspect.type)}
            </div>
          `;
          
          line.addEventListener('mouseenter', (e) => showTooltip(e, aspectTooltip));
          line.addEventListener('mouseleave', hideTooltip);
          
          svg.appendChild(line);

          // Маркер аспекта в середине линии
          const midX = (coords1.x + coords2.x) / 2;
          const midY = (coords1.y + coords2.y) / 2;
          const angleRad = Math.atan2(coords2.y - coords1.y, coords2.x - coords1.x);

          let marker;
          const color = aspectColors[aspect.type] || '#999';

          if (aspect.type === 'Trine') {
            // Треугольник
            marker = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
            const points = createPolygonPoints(midX, midY, 3, 8, angleRad - Math.PI / 2);
            marker.setAttribute('points', points);
            marker.setAttribute('fill', color);
            marker.setAttribute('stroke', '#333');
            marker.setAttribute('stroke-width', '1.5');
          } else if (aspect.type === 'Square') {
            // Квадрат
            marker = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
            const points = createPolygonPoints(midX, midY, 4, 7.5, angleRad + Math.PI / 4);
            marker.setAttribute('points', points);
            marker.setAttribute('fill', color);
            marker.setAttribute('stroke', '#333');
            marker.setAttribute('stroke-width', '1.5');
          } else if (aspect.type === 'Sextile') {
            // Шестигранник
            marker = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
            const points = createPolygonPoints(midX, midY, 6, 7.5, angleRad);
            marker.setAttribute('points', points);
            marker.setAttribute('fill', color);
            marker.setAttribute('stroke', '#333');
            marker.setAttribute('stroke-width', '1.5');
          } else if (aspect.type === 'Opposition') {
            // Пустой круг
            marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            marker.setAttribute('cx', midX);
            marker.setAttribute('cy', midY);
            marker.setAttribute('r', '7');
            marker.setAttribute('fill', 'none');
            marker.setAttribute('stroke', color);
            marker.setAttribute('stroke-width', '2');
            marker.setAttribute('stroke-dasharray', '4,2');
          } else if (aspect.type === 'Conjunction') {
            // Заполненный круг
            marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            marker.setAttribute('cx', midX);
            marker.setAttribute('cy', midY);
            marker.setAttribute('r', '6');
            marker.setAttribute('fill', color);
            marker.setAttribute('stroke', '#333');
            marker.setAttribute('stroke-width', '1.5');
          }

          if (marker) {
            marker.style.cursor = 'pointer';
            marker.addEventListener('mouseenter', (e) => showTooltip(e, aspectTooltip));
            marker.addEventListener('mouseleave', hideTooltip);
            svg.appendChild(marker);
          }
        }
      });
    }

    // Рисуем планеты (после аспектов)
    if (data.planets) {
      const planetSymbols = {
        'Sun': '☉',
        'Moon': '☽',
        'Mercury': '☿',
        'Venus': '♀',
        'Mars': '♂',
        'Jupiter': '♃',
        'Saturn': '♄',
        'Uranus': '♅',
        'Neptune': '♆',
        'Pluto': '♇',
        'North Node': '☊',
        'South Node': '☋',
        'Syzygy': '⚸',
        'Pars Fortuna': '⚹'
      };

      const planetColors = {
        'Sun': '#FFD700',
        'Moon': '#C0C0C0',
        'Mercury': '#87CEEB',
        'Venus': '#FFB6C1',
        'Mars': '#FF6347',
        'Jupiter': '#4169E1',
        'Saturn': '#708090',
        'Uranus': '#00CED1',
        'Neptune': '#0000FF',
        'Pluto': '#8B008B',
        'North Node': '#32CD32',
        'South Node': '#FF4500',
        'Syzygy': '#9370DB',
        'Pars Fortuna': '#FF8C00'
      };

      Object.entries(data.planets).forEach(([planetName, planet]) => {
        // Используем lon_abs если есть, иначе lon
        const planetLongitude = planet.lon_abs !== undefined ? planet.lon_abs : planet.lon;
        console.log(`Planet ${planetName}: lon_abs=${planet.lon_abs}, lon=${planet.lon}, using=${planetLongitude}`);
        const coords = getCoordinates(planetLongitude);
        
        // Круг для планеты
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', coords.x);
        circle.setAttribute('cy', coords.y);
        circle.setAttribute('r', '12');
        circle.setAttribute('fill', planet.retrograde ? '#ff6b6b' : (planetColors[planetName] || '#667eea'));
        circle.setAttribute('stroke', '#333');
        circle.setAttribute('stroke-width', '2');
        circle.style.cursor = 'pointer';
        
        // Добавляем tooltip для планеты
        const planetTooltip = `
          <div style="font-weight: bold; margin-bottom: 5px;">${planetNamesRu[planetName] || planetName}</div>
          <div>Знак: ${signNamesRu[planet.sign] || planet.sign}</div>
          <div>${planet.lon_formatted}</div>
          ${planet.house ? `<div>Дом: ${planet.house}</div>` : ''}
          ${planet.retrograde ? '<div style="color: #ff6b6b;">🔴 Ретроградная</div>' : ''}
        `;
        
        circle.addEventListener('mouseenter', (e) => showTooltip(e, planetTooltip));
        circle.addEventListener('mouseleave', hideTooltip);
        
        svg.appendChild(circle);

        // Символ планеты
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', coords.x);
        text.setAttribute('y', coords.y + 3);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', 'white');
        text.setAttribute('font-weight', 'bold');
        text.textContent = planetSymbols[planetName] || planetName[0];
        svg.appendChild(text);

        // Название планеты и градусы
        const labelX = coords.x + (coords.x - centerX) * 0.2;
        const labelY = coords.y + (coords.y - centerY) * 0.2;
        
        const planetLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        planetLabel.setAttribute('x', labelX);
        planetLabel.setAttribute('y', labelY);
        planetLabel.setAttribute('text-anchor', 'middle');
        planetLabel.setAttribute('dominant-baseline', 'middle');
        planetLabel.setAttribute('font-size', '11');
        planetLabel.setAttribute('font-weight', 'bold');
        planetLabel.setAttribute('fill', '#333');
        planetLabel.textContent = planetNamesRu[planetName] || planetName;
        svg.appendChild(planetLabel);

        // Знак зодиака
        const signLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        signLabel.setAttribute('x', labelX);
        signLabel.setAttribute('y', labelY + 15);
        signLabel.setAttribute('text-anchor', 'middle');
        signLabel.setAttribute('dominant-baseline', 'middle');
        signLabel.setAttribute('font-size', '9');
        signLabel.setAttribute('fill', '#666');
        signLabel.textContent = signNamesRu[planet.sign] || planet.sign;
        svg.appendChild(signLabel);
      });
    }

    // Рисуем знаки зодиака
    const zodiacSigns = [
      '♈', '♉', '♊', '♋', '♌', '♍',
      '♎', '♏', '♐', '♑', '♒', '♓'
    ];
    
    const zodiacNames = [
      'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
      'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
    ];
    
    zodiacSigns.forEach((sign, index) => {
      // Знаки зодиака должны быть в центре каждого 30-градусного сектора
      // Овен: 0°-30° (центр на 15°), Телец: 30°-60° (центр на 45°), и т.д.
      // Используем правильный порядок против часовой стрелки
      const signDegree = index * 30 + 15;
      console.log(`Знак ${zodiacNames[index]} (${sign}): центр на ${signDegree}°`);
      const angle = -(signDegree + 180) * (Math.PI / 180);
      const x = centerX + (radius + 30) * Math.cos(angle);
      const y = centerY + (radius + 30) * Math.sin(angle);
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', x);
      text.setAttribute('y', y);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('font-size', '20');
      text.setAttribute('font-weight', 'bold');
      text.setAttribute('fill', '#333');
      text.style.cursor = 'pointer';
      text.textContent = sign;
      
      // Добавляем tooltip для знака зодиака
      const signTooltip = `
        <div style="font-weight: bold; margin-bottom: 5px;">${zodiacNames[index]}</div>
        <div>Градусы: ${index * 30}° - ${(index + 1) * 30}°</div>
        <div style="margin-top: 5px; font-size: 10px; color: #ccc;">
          ${getZodiacDescription(zodiacNames[index])}
        </div>
      `;
      
      text.addEventListener('mouseenter', (e) => showTooltip(e, signTooltip));
      text.addEventListener('mouseleave', hideTooltip);
      
      svg.appendChild(text);
    });

    // Добавляем градусы знаков зодиака
    for (let i = 0; i < 12; i++) {
      // Градусы должны быть в начале каждого 30-градусного сектора
      // Используем правильный порядок против часовой стрелки
      const degree = i * 30;
      const angle = -(degree + 180) * (Math.PI / 180);
      const x = centerX + (radius + 50) * Math.cos(angle);
      const y = centerY + (radius + 50) * Math.sin(angle);
      
      const degreeText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      degreeText.setAttribute('x', x);
      degreeText.setAttribute('y', y);
      degreeText.setAttribute('text-anchor', 'middle');
      degreeText.setAttribute('dominant-baseline', 'middle');
      degreeText.setAttribute('font-size', '12');
      degreeText.setAttribute('fill', '#666');
      degreeText.textContent = `${i * 30}°`;
      svg.appendChild(degreeText);
    }

    chartRef.current.appendChild(svg);

    // Очистка tooltip при размонтировании
    return () => {
      if (tooltip && tooltip.parentNode) {
        tooltip.parentNode.removeChild(tooltip);
      }
    };
  }, [data]);

  return (
    <div>
      <h2>🪐 Натальная карта</h2>
      <div className="chart-container">
        <div ref={chartRef}></div>
      </div>
      {data && (
        <div style={{ textAlign: 'center', marginTop: '20px', color: '#666' }}>
          <p><strong>Дата:</strong> {data.date} <strong>Время:</strong> {data.time}</p>
          <p><strong>Место:</strong> {data.location.lat}°N, {data.location.lon_abs}°E</p>
        </div>
      )}
    </div>
  );
};

export default NatalChart;
