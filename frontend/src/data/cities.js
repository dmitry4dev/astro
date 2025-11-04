// Кэш для городов
let citiesCache = new Map();
let lastCacheUpdate = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 часа

// Функция для проверки известных городов с точными координатами
const getKnownCityCoordinates = (query) => {
  const knownCities = {
    'санкт-петербург': { lat: 59.9386, lon: 30.3141, name: 'Санкт-Петербург', country: 'Россия' },
    'питер': { lat: 59.9386, lon: 30.3141, name: 'Санкт-Петербург', country: 'Россия' },
    'спб': { lat: 59.9386, lon: 30.3141, name: 'Санкт-Петербург', country: 'Россия' },
    'москва': { lat: 55.7558, lon: 37.6173, name: 'Москва', country: 'Россия' },
    'moscow': { lat: 55.7558, lon: 37.6173, name: 'Москва', country: 'Россия' },
    'st petersburg': { lat: 59.9386, lon: 30.3141, name: 'Санкт-Петербург', country: 'Россия' },
    'petersburg': { lat: 59.9386, lon: 30.3141, name: 'Санкт-Петербург', country: 'Россия' }
  };
  
  const lowerQuery = query.toLowerCase().trim();
  return knownCities[lowerQuery];
};

// Функция для получения городов из GeoNames API (бесплатный, без токенов)
const fetchCitiesFromGeoNames = async (query) => {
  try {
    const response = await fetch(
      `https://secure.geonames.org/searchJSON?name=${encodeURIComponent(query)}&maxRows=10&username=demo&style=full`
    );
    
    if (!response.ok) {
      throw new Error('GeoNames API недоступен');
    }
    
    const data = await response.json();
    
    // Проверяем, что geonames существует и является массивом
    if (!data.geonames || !Array.isArray(data.geonames)) {
      console.warn('GeoNames API вернул неожиданный формат данных');
      return [];
    }
    
    return data.geonames
      .filter(city => city.fcode && city.fcode.startsWith('P.PPL'))
      .map(city => ({
        name: city.name,
        country: city.countryName,
        lat: parseFloat(city.lat),
        lon: parseFloat(city.lng),
        tz: getTimezoneFromCoordinates(parseFloat(city.lat), parseFloat(city.lng))
      }))
      .slice(0, 10);
  } catch (error) {
    console.warn('GeoNames API недоступен:', error);
    return [];
  }
};

// Функция для получения городов из Photon API (бесплатный, без токенов)
const fetchCitiesFromPhoton = async (query) => {
  try {
    // Упрощаем запрос к Photon API
    const response = await fetch(
      `https://photon.komoot.io/api?q=${encodeURIComponent(query)}&limit=10`
    );
    
    if (!response.ok) {
      throw new Error(`Photon API недоступен: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Проверяем, что features существует и является массивом
    if (!data.features || !Array.isArray(data.features)) {
      console.warn('Photon API вернул неожиданный формат данных');
      return [];
    }
    
    return data.features
      .filter(feature => {
        const type = feature.properties?.type;
        return type === 'city' || type === 'town' || type === 'village' || type === 'locality';
      })
      .map(feature => ({
        name: feature.properties?.name || 'Неизвестно',
        country: feature.properties?.country || 'Неизвестно',
        lat: feature.geometry?.coordinates?.[1] || 0,
        lon: feature.geometry?.coordinates?.[0] || 0,
        tz: getTimezoneFromCoordinates(
          feature.geometry?.coordinates?.[1] || 0, 
          feature.geometry?.coordinates?.[0] || 0
        )
      }))
      .filter(city => city.lat !== 0 && city.lon !== 0) // Фильтруем города с валидными координатами
      .slice(0, 10);
  } catch (error) {
    console.warn('Photon API недоступен:', error);
    return [];
  }
};

// Функция для получения городов из API
export const fetchCitiesFromAPI = async (query) => {
  try {
    // Сначала проверяем известные города с точными координатами
    const knownCity = getKnownCityCoordinates(query);
    if (knownCity) {
      return [{
        name: knownCity.name,
        country: knownCity.country,
        lat: knownCity.lat,
        lon: knownCity.lon,
        tz: getTimezoneFromCoordinates(knownCity.lat, knownCity.lon)
      }];
    }

    // Проверяем кэш
    const cacheKey = query.toLowerCase();
    if (citiesCache.has(cacheKey) && Date.now() - lastCacheUpdate < CACHE_DURATION) {
      return citiesCache.get(cacheKey);
    }

    // Пробуем несколько бесплатных API с fallback
    let formattedCities = [];
    
    // 1. Сначала пробуем GeoNames API
    try {
      formattedCities = await fetchCitiesFromGeoNames(query);
      if (formattedCities.length > 0) {
        console.log('Используем GeoNames API');
      }
    } catch (error) {
      console.warn('GeoNames API недоступен:', error);
    }
    
    // 2. Если GeoNames не дал результатов, пробуем Photon API
    if (formattedCities.length === 0) {
      try {
        formattedCities = await fetchCitiesFromPhoton(query);
        if (formattedCities.length > 0) {
          console.log('Используем Photon API');
        }
      } catch (error) {
        console.warn('Photon API недоступен:', error);
      }
    }
    
    // 3. Если и Photon не дал результатов, используем Nominatim как последний fallback
    if (formattedCities.length === 0) {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=10&addressdetails=1&extratags=1&bounded=1&dedupe=1&polygon_geojson=0`
        );
        
        if (response.ok) {
          const cities = await response.json();
          formattedCities = cities
            .filter(city => {
              const isCity = city.type === 'city' || city.type === 'town' || city.type === 'village' || city.class === 'place';
              const hasImportance = city.importance && city.importance > 0.3;
              return isCity && hasImportance;
            })
            .sort((a, b) => (b.importance || 0) - (a.importance || 0))
            .map(city => ({
              name: city.display_name.split(',')[0],
              country: city.address?.country || 'Неизвестно',
              lat: parseFloat(city.lat),
              lon: parseFloat(city.lon),
              tz: getTimezoneFromCoordinates(parseFloat(city.lat), parseFloat(city.lon))
            }))
            .slice(0, 10);
          console.log('Используем Nominatim API');
        }
      } catch (error) {
        console.warn('Nominatim API недоступен:', error);
      }
    }

    // Сохраняем в кэш
    citiesCache.set(cacheKey, formattedCities);
    lastCacheUpdate = Date.now();
    
    return formattedCities;
  } catch (error) {
    console.warn('Ошибка загрузки городов из API:', error);
    // Возвращаем локальную базу как fallback
    return searchCitiesLocal(query);
  }
};

// Локальная база данных городов (fallback)
const citiesDatabase = [
  // Россия
  { name: "Москва", country: "Россия", lat: 55.7558, lon: 37.6173, tz: "+03:00" },
  { name: "Санкт-Петербург", country: "Россия", lat: 59.9386, lon: 30.3141, tz: "+03:00" },
  { name: "Казань", country: "Россия", lat: 55.8304, lon: 49.0661, tz: "+03:00" },
  { name: "Екатеринбург", country: "Россия", lat: 56.8431, lon: 60.6454, tz: "+05:00" },
  { name: "Новосибирск", country: "Россия", lat: 55.0084, lon: 82.9357, tz: "+07:00" },
  { name: "Нижний Новгород", country: "Россия", lat: 56.2965, lon: 43.9361, tz: "+03:00" },
  { name: "Самара", country: "Россия", lat: 53.2001, lon: 50.15, tz: "+04:00" },
  { name: "Омск", country: "Россия", lat: 54.9885, lon: 73.3242, tz: "+06:00" },
  { name: "Ростов-на-Дону", country: "Россия", lat: 47.2357, lon: 39.7015, tz: "+03:00" },
  { name: "Уфа", country: "Россия", lat: 54.7388, lon: 55.9721, tz: "+05:00" },
  { name: "Красноярск", country: "Россия", lat: 56.0184, lon: 92.8672, tz: "+07:00" },
  { name: "Воронеж", country: "Россия", lat: 51.672, lon: 39.1843, tz: "+03:00" },
  { name: "Пермь", country: "Россия", lat: 58.0105, lon: 56.2502, tz: "+05:00" },
  { name: "Волгоград", country: "Россия", lat: 48.708, lon: 44.5133, tz: "+03:00" },
  { name: "Краснодар", country: "Россия", lat: 45.0448, lon: 38.976, tz: "+03:00" },
  { name: "Саратов", country: "Россия", lat: 51.5406, lon: 46.0086, tz: "+04:00" },
  { name: "Тюмень", country: "Россия", lat: 57.1522, lon: 65.5272, tz: "+05:00" },
  { name: "Тольятти", country: "Россия", lat: 53.5303, lon: 49.3461, tz: "+04:00" },
  { name: "Ижевск", country: "Россия", lat: 56.8527, lon: 53.2045, tz: "+04:00" },
  { name: "Барнаул", country: "Россия", lat: 53.3548, lon: 83.7698, tz: "+07:00" },
  
  // Украина
  { name: "Киев", country: "Украина", lat: 50.4501, lon: 30.5234, tz: "+02:00" },
  { name: "Харьков", country: "Украина", lat: 49.9935, lon: 36.2304, tz: "+02:00" },
  { name: "Одесса", country: "Украина", lat: 46.4825, lon: 30.7233, tz: "+02:00" },
  { name: "Днепр", country: "Украина", lat: 48.4647, lon: 35.0462, tz: "+02:00" },
  { name: "Донецк", country: "Украина", lat: 48.0159, lon: 37.8028, tz: "+02:00" },
  
  // Беларусь
  { name: "Минск", country: "Беларусь", lat: 53.9045, lon: 27.5615, tz: "+03:00" },
  { name: "Гомель", country: "Беларусь", lat: 52.4242, lon: 31.0143, tz: "+03:00" },
  
  // Казахстан
  { name: "Алматы", country: "Казахстан", lat: 43.222, lon: 76.8512, tz: "+06:00" },
  { name: "Нур-Султан", country: "Казахстан", lat: 51.1694, lon: 71.4491, tz: "+06:00" },
  { name: "Шымкент", country: "Казахстан", lat: 42.3417, lon: 69.5901, tz: "+06:00" },
  
  // Европа
  { name: "Лондон", country: "Великобритания", lat: 51.5074, lon: -0.1278, tz: "+00:00" },
  { name: "Париж", country: "Франция", lat: 48.8566, lon: 2.3522, tz: "+01:00" },
  { name: "Берлин", country: "Германия", lat: 52.5200, lon: 13.4050, tz: "+01:00" },
  { name: "Рим", country: "Италия", lat: 41.9028, lon: 12.4964, tz: "+01:00" },
  { name: "Мадрид", country: "Испания", lat: 40.4168, lon: -3.7038, tz: "+01:00" },
  { name: "Амстердам", country: "Нидерланды", lat: 52.3676, lon: 4.9041, tz: "+01:00" },
  { name: "Прага", country: "Чехия", lat: 50.0755, lon: 14.4378, tz: "+01:00" },
  { name: "Вена", country: "Австрия", lat: 48.2082, lon: 16.3738, tz: "+01:00" },
  { name: "Варшава", country: "Польша", lat: 52.2297, lon: 21.0122, tz: "+01:00" },
  { name: "Будапешт", country: "Венгрия", lat: 47.4979, lon: 19.0402, tz: "+01:00" },
  
  // Америка
  { name: "Нью-Йорк", country: "США", lat: 40.7128, lon: -74.0060, tz: "-05:00" },
  { name: "Лос-Анджелес", country: "США", lat: 34.0522, lon: -118.2437, tz: "-08:00" },
  { name: "Чикаго", country: "США", lat: 41.8781, lon: -87.6298, tz: "-06:00" },
  { name: "Торонто", country: "Канада", lat: 43.6532, lon: -79.3832, tz: "-05:00" },
  { name: "Мехико", country: "Мексика", lat: 19.4326, lon: -99.1332, tz: "-06:00" },
  { name: "Сан-Паулу", country: "Бразилия", lat: -23.5505, lon: -46.6333, tz: "-03:00" },
  { name: "Буэнос-Айрес", country: "Аргентина", lat: -34.6118, lon: -58.3960, tz: "-03:00" },
  
  // Азия
  { name: "Пекин", country: "Китай", lat: 39.9042, lon: 116.4074, tz: "+08:00" },
  { name: "Шанхай", country: "Китай", lat: 31.2304, lon: 121.4737, tz: "+08:00" },
  { name: "Токио", country: "Япония", lat: 35.6762, lon: 139.6503, tz: "+09:00" },
  { name: "Сеул", country: "Южная Корея", lat: 37.5665, lon: 126.9780, tz: "+09:00" },
  { name: "Сингапур", country: "Сингапур", lat: 1.3521, lon: 103.8198, tz: "+08:00" },
  { name: "Бангкок", country: "Таиланд", lat: 13.7563, lon: 100.5018, tz: "+07:00" },
  { name: "Дели", country: "Индия", lat: 28.7041, lon: 77.1025, tz: "+05:30" },
  { name: "Мумбаи", country: "Индия", lat: 19.0760, lon: 72.8777, tz: "+05:30" },
  { name: "Дубай", country: "ОАЭ", lat: 25.2048, lon: 55.2708, tz: "+04:00" },
  { name: "Тегеран", country: "Иран", lat: 35.6892, lon: 51.3890, tz: "+03:30" },
  
  // Африка
  { name: "Каир", country: "Египет", lat: 30.0444, lon: 31.2357, tz: "+02:00" },
  { name: "Йоханнесбург", country: "ЮАР", lat: -26.2041, lon: 28.0473, tz: "+02:00" },
  { name: "Лагос", country: "Нигерия", lat: 6.5244, lon: 3.3792, tz: "+01:00" },
  
  // Австралия и Океания
  { name: "Сидней", country: "Австралия", lat: -33.8688, lon: 151.2093, tz: "+10:00" },
  { name: "Мельбурн", country: "Австралия", lat: -37.8136, lon: 144.9631, tz: "+10:00" },
  { name: "Окленд", country: "Новая Зеландия", lat: -36.8485, lon: 174.7633, tz: "+12:00" }
];

// Функция поиска городов в локальной базе (fallback)
const searchCitiesLocal = (query) => {
  if (!query || query.length < 2) return [];
  
  const lowerQuery = query.toLowerCase();
  return citiesDatabase
    .filter(city => 
      city.name.toLowerCase().includes(lowerQuery) ||
      city.country.toLowerCase().includes(lowerQuery)
    )
    .slice(0, 10);
};

// Функция определения часового пояса по координатам (упрощенная)
const getTimezoneFromCoordinates = (lat, lon) => {
  // Упрощенное определение часового пояса по долготе
  const timezoneOffset = Math.round(lon / 15);
  const sign = timezoneOffset >= 0 ? '+' : '';
  const hours = Math.abs(timezoneOffset);
  return `${sign}${hours.toString().padStart(2, '0')}:00`;
};

// Основная функция поиска городов
export const searchCities = async (query) => {
  if (!query || query.length < 2) return [];
  
  try {
    // Сначала пробуем API
    const apiResults = await fetchCitiesFromAPI(query);
    if (apiResults && apiResults.length > 0) {
      return apiResults;
    }
  } catch (error) {
    console.warn('API недоступен, используем локальную базу:', error);
  }
  
  // Fallback на локальную базу
  return searchCitiesLocal(query);
};
