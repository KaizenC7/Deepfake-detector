import { Routes, Route } from 'react-router-dom'
import { Navbar, Footer } from './components/shared'
import Landing       from './pages/Landing'
import AudioDetector from './pages/AudioDetector'
import ImageDetector from './pages/ImageDetector'
import About         from './pages/About'
import Extension     from './pages/Extension'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"          element={<Landing />} />
          <Route path="/audio"     element={<AudioDetector />} />
          <Route path="/image"     element={<ImageDetector />} />
          <Route path="/about"     element={<About />} />
          <Route path="/extension" element={<Extension />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
