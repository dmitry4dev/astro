import React, { useState } from 'react';
import Button from './ui/Button';
import Input from './ui/Input';
import Label from './ui/Label';
import CityAutocomplete from './CityAutocomplete';

const ChartForm = ({ onSubmit, loading, initialData }) => {
  const [formData, setFormData] = useState(initialData || {
    date: '2001-04-18',
    time: '18:28',
    lat: 59.938732,
    lon: 30.316229,
    tz: '+03:00',
    city: 'Санкт-Петербург, Россия'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCitySelect = (city) => {
    setFormData(prev => ({
      ...prev,
      lat: city.lat,
      lon: city.lon,
      tz: city.tz,
      city: `${city.name}, ${city.country}`
    }));
  };

  const handleCityInputChange = (value) => {
    setFormData(prev => ({
      ...prev,
      city: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div>
      <h2>🌟 Параметры натальной карты</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <Label htmlFor="date" required>Дата рождения</Label>
          <Input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <Label htmlFor="time" required>Время рождения</Label>
          <Input
            type="time"
            id="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <Label htmlFor="city" required>Место рождения</Label>
          <CityAutocomplete
            value={formData.city}
            onChange={handleCityInputChange}
            onCitySelect={handleCitySelect}
            placeholder="Начните вводить название города..."
          />
        </div>

        <div className="form-group">
          <Label htmlFor="tz" required>Часовой пояс</Label>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            ⚠️ Важно: Выберите правильный часовой пояс для точных расчетов
          </div>
          <select
            id="tz"
            name="tz"
            value={formData.tz}
            onChange={handleChange}
            className="input"
            required
          >
            <option value="+00:00">UTC+0 (GMT)</option>
            <option value="+01:00">UTC+1 (CET)</option>
            <option value="+02:00">UTC+2 (EET)</option>
            <option value="+03:00">UTC+3 (MSK)</option>
            <option value="+04:00">UTC+4</option>
            <option value="+05:00">UTC+5</option>
            <option value="+06:00">UTC+6</option>
            <option value="+07:00">UTC+7</option>
            <option value="+08:00">UTC+8</option>
            <option value="+09:00">UTC+9</option>
            <option value="+10:00">UTC+10</option>
            <option value="+11:00">UTC+11</option>
            <option value="+12:00">UTC+12</option>
            <option value="-01:00">UTC-1</option>
            <option value="-02:00">UTC-2</option>
            <option value="-03:00">UTC-3</option>
            <option value="-04:00">UTC-4</option>
            <option value="-05:00">UTC-5 (EST)</option>
            <option value="-06:00">UTC-6 (CST)</option>
            <option value="-07:00">UTC-7 (MST)</option>
            <option value="-08:00">UTC-8 (PST)</option>
            <option value="-09:00">UTC-9</option>
            <option value="-10:00">UTC-10</option>
            <option value="-11:00">UTC-11</option>
            <option value="-12:00">UTC-12</option>
          </select>
        </div>

        <div className="button-group">
          <Button 
            type="submit" 
            loading={loading}
            size="lg"
          >
            ✨ Рассчитать карту судьбы
          </Button>
          
          <Button 
            type="button" 
            variant="secondary"
            size="lg"
            onClick={() => {
              setFormData({
                date: '2001-04-18',
                time: '18:28',
                lat: 59.938732,
                lon: 30.316229,
                tz: '+03:00',
                city: 'Санкт-Петербург, Россия'
              });
            }}
            disabled={loading}
          >
            🔮 Загрузить пример
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ChartForm;