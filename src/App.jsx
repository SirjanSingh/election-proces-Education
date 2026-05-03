import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Chatbot from './components/Chatbot.jsx';
import ScrollProgress from './components/ScrollProgress.jsx';
import Home from './pages/Home.jsx';
import Journey from './pages/Journey.jsx';
import Coach from './pages/Coach.jsx';
import IDChecker from './pages/IDChecker.jsx';
import Quiz from './pages/Quiz.jsx';
import CalendarPage from './pages/Calendar.jsx';
import MapPage from './pages/Map.jsx';
import Compare from './pages/Compare.jsx';

function NotFound() {
  return (
    <section className="section section-top">
      <div className="container" style={{ textAlign: 'center' }}>
        <h2>404 — Page not found</h2>
        <p>Try the navigation above.</p>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollProgress />
        <div className="mesh" aria-hidden>
          <div className="orb orb1" /><div className="orb orb2" /><div className="orb orb3" />
        </div>

        <Nav />

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/coach" element={<Coach />} />
            <Route path="/id" element={<IDChecker />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
        <Chatbot />
      </BrowserRouter>
    </AppProvider>
  );
}
