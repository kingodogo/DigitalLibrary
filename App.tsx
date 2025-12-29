
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Library from './pages/Library';
import Reader from './pages/Reader';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Reader gets its own full-screen layout logic internally to be immersive */}
        <Route path="/book/:id" element={<Reader />} />
        
        {/* Main site pages wrapped in shared layout */}
        <Route 
          path="/*" 
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/library" element={<Library />} />
              </Routes>
            </Layout>
          } 
        />
      </Routes>
    </Router>
  );
};

export default App;
