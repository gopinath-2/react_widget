import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Widget from './Widget'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/widget" replace />} />
        <Route path="/widget" element={<Widget />} />
      </Routes>
    </Router>
  )
}

export default App

