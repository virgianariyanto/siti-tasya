import { useState, useEffect } from 'react'
import { ContentContext } from './content-core'
import {
  contentApi,
  servicesApi,
  galleryApi,
  testimonialsApi,
} from '../services/api'

const DEFAULT_CONTENT = {
  hero: {
    statusBadge: 'AVAILABLE FOR FREELANCE',
    titleName: 'Siti Tasya',
    titleRole: 'Illustrator',
    titleCity: 'Bekasi',
    titleCountry: 'Indonesia',
    subtitle:
      "Creating magical worlds and gentle characters for children's stories. I turn daydreams into tactile digital art with a heart.",
    btn1Text: 'View My Work',
    btn1Link: '#work',
    btn2Text: 'Hire Me',
    btn2Link: '#contact',
    stat1Value: '50+',
    stat1Label: 'Books Illustrated',
    stat2Value: '120+',
    stat2Label: 'Character Designs',
    imageUrl: '',
    imageAlt: 'Hero Illustration',
  },
  about: {
    headlinePart1: 'A bit',
    headlinePart2: 'about',
    headlinePart3: 'my',
    headlinePart4: 'world...',
    paragraph1:
      "Hello! I'm Siti, a visual storyteller specialized in children's book illustration and character design. Living in the vibrant city of Bekasi, I draw inspiration from both urban hustle and the quiet moments of imagination.",
    paragraph2:
      'My work is characterized by organic textures, warm palettes, and a sense of wonder. I believe every character has a secret story waiting to be told through a single brushstroke.',
    avatarUrl: '',
    avatarAlt: 'Siti Tasya Avatar',
    toolboxLabel: 'MY TOOLBOX:',
    toolboxIcons: [
      { id: 't1', icon: 'photo_library', name: 'Photoshop' },
      { id: 't2', icon: 'format_paint', name: 'Procreate' },
      { id: 't3', icon: 'brush', name: 'Traditional Inks' },
    ],
  },
  services: {
    sectionTitle: 'Magical Services',
    sectionSubtitle:
      'Bringing your creative visions to life with a gentle touch and story-driven artistry.',
    items: [],
  },
  gallery: {
    sectionTitle: 'Illustration Gallery',
    sectionSubtitle: 'A window into my digital sketchbook—where paper textures meet digital dreams.',
    categories: ['All Stories', 'Characters', 'Books', 'Printed Art/Painting'],
    items: [],
  },
  testimonials: {
    sectionTitle: 'Kind words from storytellers',
    items: [],
  },
  contact: {
    sectionTitle: "Let's create something magical together",
    sectionSubtitle:
      'Whether you have a book idea, a brand project, or just want to say hi, my inbox is always open for new adventures.',
    email: 'hello@sititasya.com',
    location: 'Bekasi, Indonesia',
    socialLinks: [
      { id: 's1', name: 'LinkedIn', label: 'In', url: 'https://linkedin.com', icon: 'linkedin' },
      { id: 's2', name: 'Instagram', label: 'Ig', url: 'https://instagram.com', icon: 'instagram' },
      { id: 's3', name: 'Behance', label: 'Be', url: 'https://behance.net', icon: 'behance' },
    ],
  },
  footer: {
    brandName: 'Siti Tasya',
    copyright: '© 2024 Siti Tasya. Hand-drawn with love in Bekasi.',
    craftBadge: 'Crafted with magic',
    footerLinks: [
      { id: 'f1', label: 'Instagram', url: 'https://instagram.com', icon: 'instagram' },
      { id: 'f2', label: 'Twitter', url: 'https://twitter.com', icon: 'x' },
      { id: 'f3', label: 'Behance', url: 'https://behance.net', icon: 'behance' },
      { id: 'f4', label: 'Email', url: 'mailto:hello@sititasya.com', icon: 'mail' },
    ],
  },
}

const EMPTY_CONTENT = {
  hero: {
    statusBadge: '',
    titleName: '',
    titleRole: '',
    titleCity: '',
    titleCountry: '',
    subtitle: '',
    btn1Text: '',
    btn1Link: '#work',
    btn2Text: '',
    btn2Link: '#contact',
    stat1Value: '',
    stat1Label: '',
    stat2Value: '',
    stat2Label: '',
    imageUrl: '',
    imageAlt: '',
  },
  about: {
    headlinePart1: '',
    headlinePart2: '',
    headlinePart3: '',
    headlinePart4: '',
    paragraph1: '',
    paragraph2: '',
    avatarUrl: '',
    avatarAlt: '',
    toolboxLabel: '',
    toolboxIcons: [],
  },
  services: {
    sectionTitle: DEFAULT_CONTENT.services.sectionTitle,
    sectionSubtitle: DEFAULT_CONTENT.services.sectionSubtitle,
    items: [],
  },
  gallery: {
    sectionTitle: DEFAULT_CONTENT.gallery.sectionTitle,
    sectionSubtitle: DEFAULT_CONTENT.gallery.sectionSubtitle,
    categories: DEFAULT_CONTENT.gallery.categories,
    items: [],
  },
  testimonials: {
    sectionTitle: DEFAULT_CONTENT.testimonials.sectionTitle,
    items: [],
  },
  contact: {
    sectionTitle: '',
    sectionSubtitle: '',
    email: '',
    location: '',
    socialLinks: [],
  },
  footer: {
    brandName: '',
    copyright: '',
    craftBadge: '',
    footerLinks: [],
  },
}

const CACHE_KEY = 'site_content_cache'

function clearLegacyCache() {
  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

function preloadImage(src, timeoutMs = 1500) {
  if (!src || typeof window === 'undefined') return Promise.resolve()
  return new Promise((resolve) => {
    const img = new Image()
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(done, timeoutMs)
    img.onload = done
    img.onerror = done
    img.src = src
    if (img.complete) done()
  })
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(EMPTY_CONTENT)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const loadContent = async () => {
    try {
      const data = await contentApi.getBootstrap()
      const siteData = data?.content || {}

      const nextContent = {
        hero: siteData.hero ?? DEFAULT_CONTENT.hero,
        about: siteData.about ?? DEFAULT_CONTENT.about,
        contact: siteData.contact ?? DEFAULT_CONTENT.contact,
        footer: siteData.footer ?? DEFAULT_CONTENT.footer,
        services: {
          ...DEFAULT_CONTENT.services,
          ...(siteData.services || {}),
          items: Array.isArray(data?.services) ? data.services : [],
        },
        gallery: {
          ...DEFAULT_CONTENT.gallery,
          ...(siteData.gallery || {}),
          items: Array.isArray(data?.gallery) ? data.gallery : [],
        },
        testimonials: {
          ...DEFAULT_CONTENT.testimonials,
          ...(siteData.testimonials || {}),
          items: Array.isArray(data?.testimonials) ? data.testimonials : [],
        },
      }

      // Preload above-the-fold images so they appear immediately with text
      await Promise.all([
        preloadImage(nextContent.hero?.imageUrl),
        preloadImage(nextContent.about?.avatarUrl),
      ])

      setContent(nextContent)
      setLoadError(null)
    } catch (err) {
      console.error('Gagal mengambil konten dari PostgreSQL:', err)
      setLoadError(err.message || 'Gagal memuat konten terbaru dari database.')
      setContent((prev) => (prev === EMPTY_CONTENT ? DEFAULT_CONTENT : prev))
    } finally {
      setIsLoading(false)
    }
  }

  // Always fetch fresh content from PostgreSQL on initial mount (no stale localStorage cache)
  useEffect(() => {
    clearLegacyCache()
    loadContent()
  }, [])

  // Section updaters
  const updateHero = async (newHeroData) => {
    setContent((prev) => ({
      ...prev,
      hero: { ...prev.hero, ...newHeroData },
    }))
    try {
      await contentApi.updateSection('hero', newHeroData)
    } catch (err) {
      console.error('Gagal menyimpan Hero ke PostgreSQL:', err)
    }
  }

  const updateAbout = async (newAboutData) => {
    setContent((prev) => ({
      ...prev,
      about: { ...prev.about, ...newAboutData },
    }))
    try {
      await contentApi.updateSection('about', newAboutData)
    } catch (err) {
      console.error('Gagal menyimpan About ke PostgreSQL:', err)
    }
  }

  // Services CRUD
  const addService = async (newService) => {
    const tempId = newService.id || `srv-${Date.now()}`
    const itemWithId = { ...newService, id: tempId }

    setContent((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        items: [...prev.services.items, itemWithId],
      },
    }))

    try {
      const created = await servicesApi.create(newService)
      if (created && created.id) {
        setContent((prev) => ({
          ...prev,
          services: {
            ...prev.services,
            items: prev.services.items.map((item) =>
              item.id === tempId ? { ...item, ...created } : item
            ),
          },
        }))
        return created
      }
      return itemWithId
    } catch (err) {
      console.warn('Layanan gagal disimpan ke PostgreSQL:', err)
      return itemWithId
    }
  }

  const updateService = async (id, updatedService) => {
    setContent((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        items: prev.services.items.map((item) =>
          String(item.id) === String(id) ? { ...item, ...updatedService } : item
        ),
      },
    }))
    try {
      await servicesApi.update(id, updatedService)
    } catch (err) {
      console.warn('Pembaruan layanan gagal disimpan ke PostgreSQL:', err)
    }
  }

  const deleteService = async (id) => {
    setContent((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        items: prev.services.items.filter((item) => String(item.id) !== String(id)),
      },
    }))
    try {
      await servicesApi.delete(id)
    } catch (err) {
      console.warn('Penghapusan layanan gagal di PostgreSQL:', err)
    }
  }

  // Gallery CRUD
  const addGalleryItem = async (newItem) => {
    const tempId = newItem.id || `gal-${Date.now()}`
    const itemWithId = { ...newItem, id: tempId }

    setContent((prev) => ({
      ...prev,
      gallery: {
        ...prev.gallery,
        items: [itemWithId, ...prev.gallery.items],
      },
    }))

    try {
      const created = await galleryApi.create(newItem)
      if (created && created.id) {
        setContent((prev) => ({
          ...prev,
          gallery: {
            ...prev.gallery,
            items: prev.gallery.items.map((item) =>
              item.id === tempId ? { ...item, ...created } : item
            ),
          },
        }))
        return created
      }
      return itemWithId
    } catch (err) {
      console.warn('Karya gagal disimpan ke PostgreSQL:', err)
      return itemWithId
    }
  }

  const updateGalleryItem = async (id, updatedItem) => {
    setContent((prev) => ({
      ...prev,
      gallery: {
        ...prev.gallery,
        items: prev.gallery.items.map((item) =>
          String(item.id) === String(id) ? { ...item, ...updatedItem } : item
        ),
      },
    }))
    try {
      await galleryApi.update(id, updatedItem)
    } catch (err) {
      console.warn('Pembaruan karya gagal disimpan ke PostgreSQL:', err)
    }
  }

  const deleteGalleryItem = async (id) => {
    setContent((prev) => ({
      ...prev,
      gallery: {
        ...prev.gallery,
        items: prev.gallery.items.filter((item) => String(item.id) !== String(id)),
      },
    }))
    try {
      await galleryApi.delete(id)
    } catch (err) {
      console.warn('Penghapusan karya gagal di PostgreSQL:', err)
    }
  }

  // Testimonials CRUD
  const addTestimonial = async (newItem) => {
    const tempId = newItem.id || `test-${Date.now()}`
    const itemWithId = { ...newItem, id: tempId }

    setContent((prev) => ({
      ...prev,
      testimonials: {
        ...prev.testimonials,
        items: [...prev.testimonials.items, itemWithId],
      },
    }))

    try {
      const created = await testimonialsApi.create(newItem)
      if (created && created.id) {
        setContent((prev) => ({
          ...prev,
          testimonials: {
            ...prev.testimonials,
            items: prev.testimonials.items.map((item) =>
              item.id === tempId ? { ...item, ...created } : item
            ),
          },
        }))
        return created
      }
      return itemWithId
    } catch (err) {
      console.warn('Testimoni gagal disimpan ke PostgreSQL:', err)
      return itemWithId
    }
  }

  const updateTestimonial = async (id, updatedItem) => {
    setContent((prev) => ({
      ...prev,
      testimonials: {
        ...prev.testimonials,
        items: prev.testimonials.items.map((item) =>
          String(item.id) === String(id) ? { ...item, ...updatedItem } : item
        ),
      },
    }))
    try {
      await testimonialsApi.update(id, updatedItem)
    } catch (err) {
      console.warn('Pembaruan testimoni gagal disimpan ke PostgreSQL:', err)
    }
  }

  const deleteTestimonial = async (id) => {
    setContent((prev) => ({
      ...prev,
      testimonials: {
        ...prev.testimonials,
        items: prev.testimonials.items.filter((item) => String(item.id) !== String(id)),
      },
    }))
    try {
      await testimonialsApi.delete(id)
    } catch (err) {
      console.warn('Penghapusan testimoni gagal di PostgreSQL:', err)
    }
  }

  // Contact & Footer
  const updateContact = async (newContactData) => {
    setContent((prev) => ({
      ...prev,
      contact: { ...prev.contact, ...newContactData },
    }))
    try {
      await contentApi.updateSection('contact', newContactData)
    } catch (err) {
      console.error('Gagal menyimpan Kontak ke PostgreSQL:', err)
    }
  }

  const updateFooter = async (newFooterData) => {
    setContent((prev) => ({
      ...prev,
      footer: { ...prev.footer, ...newFooterData },
    }))
    try {
      await contentApi.updateSection('footer', newFooterData)
    } catch (err) {
      console.error('Gagal menyimpan Footer ke PostgreSQL:', err)
    }
  }

  // Reset to default
  const resetToDefaultContent = () => {
    clearLegacyCache()
    setContent(DEFAULT_CONTENT)
  }

  return (
    <ContentContext.Provider
      value={{
        isLoading,
        loadError,
        refreshContent: loadContent,
        content,
        hero: content.hero,
        about: content.about,
        services: content.services,
        gallery: content.gallery,
        testimonials: content.testimonials,
        contact: content.contact,
        footer: content.footer,
        updateHero,
        updateAbout,
        addService,
        updateService,
        deleteService,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        updateContact,
        updateFooter,
        resetToDefaultContent,
      }}
    >
      {children}
    </ContentContext.Provider>
  )
}

export default ContentProvider
