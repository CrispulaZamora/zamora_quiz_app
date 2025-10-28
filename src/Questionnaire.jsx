import React, { useState, useEffect } from 'react';
import { questions } from './questions';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
  marginBottom: '20px'
};

const center = { lat: 41.5033, lng: -5.7446 };

function Questionnaire() {
  const [answers, setAnswers] = useState(() => {
    const saved = localStorage.getItem('zamora_answers');
    return saved ? JSON.parse(saved) : {};
  });
  const [selectedMarker, setSelectedMarker] = useState(null);

  useEffect(() => {
    localStorage.setItem('zamora_answers', JSON.stringify(answers));
  }, [answers]);

  const handleChange = (id, value) => {
    setAnswers({ ...answers, [id]: value });
  };

  const exportToPDF = () => {
    const content = Object.entries(answers)
      .map(([id, answer]) => {
        const q = questions.find(q => q.id.toString() === id);
        return `Pregunta ${id}: ${q.text}\nRespuesta: ${answer}\n`;
      })
      .join('\n');

    const blob = new Blob([content], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'respuestas_zamora.pdf';
    link.click();
  };

  return (
    <div className="container">
      <h1>Cuestionario Zamora</h1>

      <LoadScript googleMapsApiKey="AIzaSyC5IjWrCUuG9bS33n7CvIlEIfl1bwSzABg">
        <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={15}>
          {questions.map(q => (
            <Marker
              key={q.id}
              position={q.location}
              label={`${q.id}`}
              onClick={() => setSelectedMarker(q)}
            />
          ))}
          {selectedMarker && (
            <InfoWindow
              position={selectedMarker.location}
              onCloseClick={() => setSelectedMarker(null)}
            >
              <div>
                <strong>Pregunta {selectedMarker.id}</strong>
                <p>{selectedMarker.text}</p>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>

      {questions.map(q => (
        <div key={q.id} className="question">
          <p><strong>Pregunta {q.id}:</strong> {q.text}</p>
          {q.type === 'text' && (
            <input type="text" value={answers[q.id] || ''} onChange={e => handleChange(q.id, e.target.value)} />
          )}
          {q.type === 'choice' && (
            q.options.map(opt => (
              <label key={opt} style={{ marginRight: '10px' }}>
                <input
                  type="radio"
                  name={`question-${q.id}`}
                  value={opt}
                  checked={answers[q.id] === opt}
                  onChange={e => handleChange(q.id, e.target.value)}
                />
                {opt}
              </label>
            ))
          )}
        </div>
      ))}

      <button onClick={exportToPDF}>Exportar respuestas a PDF</button>
    </div>
  );
}

export default Questionnaire;
