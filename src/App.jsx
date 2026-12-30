import { useState, useEffect } from 'react'
import AuthProvider from './context/AuthContext'
import ContentProvider from './context/ContentContext'
import { useAuth } from './context/useAuth'
import { useContent } from './context/useContent'
import DoodlesBackground from './components/DoodlesBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Gallery from './components/Gallery'
import CreativeHub from './components/CreativeHub'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Login from './components/Login'
import AdminDashboard from './components/AdminDashboard'

function HomePageSkeleton() {
  return (
    <main className="relative pt-40 pb-24 md:pt-56 md:pb-36 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
      <div className="asymmetric-grid gap-y-12 items-center">
        <div className="col-span-12 lg:col-span-7 space-y-8 lg:pr-10">
          <div className="h-9 w-56 rounded-full skeleton-shimmer" />
          <div className="space-y-4">
            <div className="h-12 md:h-16 w-4/5 rounded-2xl skeleton-shimmer" />
            <div className="h-12 md:h-16 w-3/5 rounded-2xl skeleton-shimmer" />
            <div className="h-6 w-full max-w-xl rounded-xl skeleton-shimmer mt-6" />
            <div className="h-6 w-4/5 max-w-lg rounded-xl skeleton-shimmer" />
          </div>
          <div className="flex flex-wrap gap-6 pt-2">
            <div className="h-14 w-44 rounded-2xl skeleton-shimmer" />
            <div className="h-14 w-36 rounded-2xl skeleton-shimmer" />
          </div>
          <div className="pt-8 border-t border-primary/10 flex items-center gap-12 max-w-md">
            <div className="space-y-2">
              <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
              <div className="h-3 w-28 rounded-md skeleton-shimmer" />
            </div>
            <div className="space-y-2">
              <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
              <div className="h-3 w-28 rounded-md skeleton-shimmer" />
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5">
          <div className="w-full aspect-square max-w-sm lg:max-w-lg mx-auto lg:ml-auto sketchbook-frame">
            <div className="w-full h-full rounded-sm skeleton-shimmer flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary/50 mb-3 animate-pulse">
                <span className="material-symbols-outlined text-4xl">brush</span>
              </div>
              <div className="h-3.5 w-32 bg-primary/15 rounded-full mb-2 animate-pulse" />
              <div className="h-2.5 w-20 bg-primary/10 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function AppContent() {
  const { isAuthenticated } = useAuth()
  const { isLoading } = useContent()

  const getInitialPage = () => {
    const path = window.location.pathname.toLowerCase()
    if (path.startsWith('/admin') || path.startsWith('/dashboard')) {
      return 'dashboard'
    }
    if (path.startsWith('/login')) {
      return 'login'
    }
    return 'home'
  }

  const [currentPage, setCurrentPage] = useState(getInitialPage)

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getInitialPage())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Protected route check
  useEffect(() => {
    if (currentPage === 'dashboard' && !isAuthenticated) {
      setCurrentPage('login')
      if (window.location.pathname !== '/login') {
        window.history.pushState({}, '', '/login')
      }
    }
  }, [currentPage, isAuthenticated])

  const handleNavigate = (page) => {
    // Check if trying to access protected dashboard without login
    if (page === 'dashboard' && !isAuthenticated) {
      setCurrentPage('login')
      if (window.location.pathname !== '/login') {
        window.history.pushState({}, '', '/login')
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setCurrentPage(page)
    let targetPath = '/'
    if (page === 'login') targetPath = '/login'
    if (page === 'dashboard') targetPath = '/admin'

    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">
      <DoodlesBackground />
      <Navbar onNavigate={handleNavigate} currentPage={currentPage} />
      
      {currentPage === 'login' ? (
        <main>
          <Login onNavigate={handleNavigate} />
        </main>
      ) : currentPage === 'dashboard' ? (
        <main>
          <AdminDashboard onNavigate={handleNavigate} />
        </main>
      ) : isLoading ? (
        <HomePageSkeleton />
      ) : (
        <main>
          <Hero />
          <About />
          <Services />
          <Gallery />
          <CreativeHub />
          <Contact />
        </main>
      )}

      {currentPage === 'home' && !isLoading && <Footer />}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <ContentProvider>
        <AppContent />
      </ContentProvider>
    </AuthProvider>
  )
}

export default App
