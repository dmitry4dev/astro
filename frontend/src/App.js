import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import ChartForm from './components/ChartForm';
import ResultsPage from './components/ResultsPage';
import Card from './components/ui/Card';
import './App.css';

const HomePage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Восстанавливаем данные формы если они есть
  const [formData] = useState(() => {
    return location.state?.formData || {
      date: '1993-05-13',
      time: '12:45',
      lat: 55.7558,
      lon: 37.6173,
      tz: '+03:00',
      city: 'Москва, Россия'
    };
  });

  const fetchChartData = async (formData) => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams({
        date: formData.date,
        time: formData.time,
        lat: formData.lat,
        lon: formData.lon,
        tz: formData.tz
      });

      const apiUrl = process.env.REACT_APP_API_URL || 'https://astroapi.tech-tonic.ru';
      
      const response = await fetch(`${apiUrl}/chart?${params}`);
      
      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Переходим на страницу результатов с данными
      navigate('/results', { 
        state: { 
          chartData: data, 
          formData: formData 
        } 
      });
    } catch (err) {
      setError(err.message);
      console.error('Ошибка загрузки данных:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <Card className="card-gradient card-fade-in">
          <Card.Header>
            <Card.Title>🔮 Астрологический Движок</Card.Title>
            <Card.Description>
              ✨ Раскройте тайны звезд и планет с помощью древней мудрости астрологии ✨
            </Card.Description>
          </Card.Header>
        </Card>

        <Card className="card-fade-in">
          <Card.Content>
            <ChartForm onSubmit={fetchChartData} loading={loading} initialData={formData} />
          </Card.Content>
        </Card>

        {error && (
          <Card className="error card-fade-in">
            <Card.Header>
              <Card.Title>🌙 Звезды не благоволят...</Card.Title>
            </Card.Header>
            <Card.Content>
              <p>{error}</p>
            </Card.Content>
          </Card>
        )}

        {loading && (
          <Card className="loading card-fade-in">
            <Card.Header>
              <Card.Title>🔮 Читаем звезды...</Card.Title>
            </Card.Header>
            <Card.Content>
              <p>✨ Древние силы вычисляют вашу натальную карту ✨</p>
            </Card.Content>
          </Card>
        )}
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Routes>
    </Router>
  );
}

export default App;