import React, { useState } from 'react';
import Button from './ui/Button';
import Card from './ui/Card';
import './ShareChart.css';

const ShareChart = ({ chartData, onClose }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareResult, setShareResult] = useState(null);
  const [error, setError] = useState(null);

  const handleShare = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'https://astroapi.tech-tonic.ru';
      const response = await fetch(`${apiUrl}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chart_data: chartData,
          title: title || undefined,
          description: description || undefined
        })
      });

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const result = await response.json();
      setShareResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // Можно добавить уведомление об успешном копировании
    } catch (err) {
      console.error('Ошибка копирования:', err);
    }
  };

  if (shareResult) {
    const shareUrl = `${window.location.origin}/shared/${shareResult.chart_id}`;
    
    return (
      <div className="share-overlay">
        <div className="share-modal">
          <Card className="share-success">
            <Card.Header>
              <Card.Title>✨ Карта успешно сохранена!</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="share-info">
                <h3>{shareResult.chart_info.title}</h3>
                {shareResult.chart_info.description && (
                  <p className="share-description">{shareResult.chart_info.description}</p>
                )}
                
                <div className="share-url-section">
                  <label>🔗 Ссылка для шаринга:</label>
                  <div className="url-container">
                    <input 
                      type="text" 
                      value={shareUrl} 
                      readOnly 
                      className="share-url-input"
                    />
                    <Button 
                      onClick={() => copyToClipboard(shareUrl)}
                      variant="secondary"
                      size="sm"
                    >
                      📋 Копировать
                    </Button>
                  </div>
                </div>
                
                <div className="share-actions">
                  <Button 
                    onClick={() => window.open(shareUrl, '_blank')}
                    size="lg"
                  >
                    👁️ Открыть карту
                  </Button>
                  <Button 
                    onClick={onClose}
                    variant="secondary"
                    size="lg"
                  >
                    ✨ Готово
                  </Button>
                </div>
              </div>
            </Card.Content>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="share-overlay">
      <div className="share-modal">
        <Card className="share-form">
          <Card.Header>
            <Card.Title>🔗 Поделиться картой</Card.Title>
            <Card.Description>
              Сохраните вашу натальную карту и получите ссылку для шаринга
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <div className="share-form-content">
              <div className="form-group">
                <label htmlFor="title">Название карты</label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Например: Моя натальная карта"
                  className="share-input"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="description">Описание (необязательно)</label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Добавьте описание или заметки..."
                  className="share-textarea"
                  rows="3"
                />
              </div>
              
              {error && (
                <div className="share-error">
                  <p>❌ {error}</p>
                </div>
              )}
              
              <div className="share-form-actions">
                <Button 
                  onClick={handleShare}
                  loading={loading}
                  size="lg"
                >
                  💫 Сохранить и получить ссылку
                </Button>
                <Button 
                  onClick={onClose}
                  variant="secondary"
                  size="lg"
                >
                  ❌ Отмена
                </Button>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default ShareChart;
