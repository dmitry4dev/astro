import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NatalChart from './NatalChart';
import ChartData from './ChartData';
import ShareChart from './ShareChart';
import Card from './ui/Card';
import Button from './ui/Button';
import './ResultsPage.css';

const ResultsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showShareModal, setShowShareModal] = React.useState(false);
  
  // Получаем данные из state или URL параметров
  const chartData = location.state?.chartData || null;
  const formData = location.state?.formData || null;

  // Если нет данных, перенаправляем на главную
  React.useEffect(() => {
    if (!chartData) {
      navigate('/');
    }
  }, [chartData, navigate]);

  if (!chartData) {
    return (
      <div className="results-page">
        <div className="container">
          <Card className="error">
            <Card.Header>
              <Card.Title>❌ Данные не найдены</Card.Title>
            </Card.Header>
            <Card.Content>
              <p>Не удалось загрузить данные карты. Возвращаемся на главную страницу...</p>
              <Button onClick={() => navigate('/')} size="lg">
                🏠 На главную
              </Button>
            </Card.Content>
          </Card>
        </div>
      </div>
    );
  }

  const handleBackToForm = () => {
    navigate('/', { 
      state: { 
        formData: formData,
        preserveForm: true 
      } 
    });
  };

  return (
    <div className="results-page">
      <div className="container">
        {/* Заголовок с кнопкой назад */}
        <Card className="results-header card-fade-in">
          <Card.Header>
            <div className="header-content">
              <div className="header-text">
                <Card.Title>🌟 Натальная карта</Card.Title>
                <Card.Description>
                  ✨ Карта рассчитана для {formData?.date} в {formData?.time} ✨
                </Card.Description>
              </div>
              <div className="header-actions">
                <Button 
                  onClick={() => setShowShareModal(true)}
                  variant="secondary"
                  size="sm"
                >
                  🔗 Поделиться
                </Button>
                <Button 
                  onClick={handleBackToForm}
                  variant="outline"
                  size="sm"
                >
                  ← Назад к форме
                </Button>
              </div>
            </div>
          </Card.Header>
        </Card>

        {/* Карта */}
        <Card className="card-fade-in">
          <Card.Content>
            <NatalChart data={chartData} />
          </Card.Content>
        </Card>
        
        {/* Детальные данные */}
        <Card className="card-fade-in">
          <Card.Content>
            <ChartData data={chartData} />
          </Card.Content>
        </Card>

        {/* Кнопка назад внизу */}
        <Card className="results-footer card-fade-in">
          <Card.Content>
            <div className="footer-actions">
              <Button 
                onClick={handleBackToForm}
                variant="secondary"
                size="lg"
              >
                ← Рассчитать новую карту
              </Button>
            </div>
          </Card.Content>
        </Card>
        
        {/* Модальное окно шаринга */}
        {showShareModal && (
          <ShareChart 
            chartData={chartData}
            onClose={() => setShowShareModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
