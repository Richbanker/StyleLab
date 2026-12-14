import React, { useState, useEffect } from 'react';
import { FigmaService } from './services/figmaService';
import { ComponentEditor } from './components/ComponentEditor';
import { ThemeToggle } from './components/ThemeToggle';
import { FigmaComponent } from './types/figma';
import './App.css';
import './App.css';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [components, setComponents] = useState<FigmaComponent[]>([]);
  const [accessToken, setAccessToken] = useState('');
  const [fileKey, setFileKey] = useState('');
  const [previews, setPreviews] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    // Применяем темную тему к body
    document.body.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const handleImport = async () => {
    if (!accessToken || !fileKey) {
      alert('Пожалуйста, введите токен доступа и ключ файла Figma');
      return;
    }

    try {
      const figmaService = new FigmaService(accessToken.trim());
      const file = await figmaService.getFile(fileKey.trim());
      setComponents(file.components);

      // Получаем превью для всех компонентов
      const nodeIds = file.components.map((c) => c.id);
      if (nodeIds.length > 0) {
        const images = await figmaService.getPreviewImages(fileKey.trim(), nodeIds);
        setPreviews(images);
      } else {
        setPreviews({});
      }
    } catch (error) {
      console.error('Ошибка при импорте:', error);
      alert('Ошибка при импорте файла Figma');
    }
  };

  const handleStyleChange = (componentId: string, styles: { [key: string]: string }) => {
    setComponents(prevComponents =>
      prevComponents.map(component =>
        component.id === componentId
          ? { ...component, styles }
          : component
      )
    );
  };

  return (
    <div className={isDarkMode ? 'studio studio-dark' : 'studio'}>
      <main className="studio-shell">
        <header className="studio-cover">
          <div className="studio-cover-copy">
            <p className="studio-kicker">FIGMA / DESIGN SYSTEM</p>
            <h1>StyleLab</h1>
            <p className="studio-description">Студия импортированных компонентов и их стилей.</p>
          </div>
          <div className="studio-art" aria-hidden="true"><span /><span /><span /></div>
        </header>

        <section className="studio-import" aria-labelledby="import-title">
          <h2 id="import-title">Импорт из Figma</h2>
          <div>
            <label htmlFor="figma-access-token" className="studio-label">Figma Access Token</label>
            <input
              id="figma-access-token"
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              className="studio-input"
              placeholder="Введите токен доступа Figma"
            />
          </div>

          <div>
            <label htmlFor="figma-file-key" className="studio-label">Figma File Key</label>
            <input
              id="figma-file-key"
              type="text"
              value={fileKey}
              onChange={(e) => setFileKey(e.target.value)}
              className="studio-input"
              placeholder="Введите ключ файла Figma"
            />
          </div>

          <button
            type="button"
            onClick={handleImport}
            disabled={!accessToken.trim() || !fileKey.trim()}
            className="studio-submit"
          >
            Импортировать компоненты
          </button>
        </section>

        <div className="studio-components">
          {components.map(component => (
            <ComponentEditor
              key={component.id}
              component={component}
              onStyleChange={handleStyleChange}
              previewUrl={previews[component.id]}
            />
          ))}
        </div>
      </main>

      <ThemeToggle
        isDarkMode={isDarkMode}
        onToggle={() => setIsDarkMode(!isDarkMode)}
      />
    </div>
  );
}

export default App;
