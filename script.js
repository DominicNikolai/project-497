document.documentElement.dataset.theme = 'light'
document.documentElement.dataset.lights = 'off'


const themeToggle = document.querySelector('.theme-toggle')
const lightToggle = document.querySelector('.light-toggle')
const productImages = document.querySelectorAll('article img')

// Helper to build the data attribute name from theme and lights
const getSrcAttr = (theme, lights) => 
  `${theme}${lights.charAt(0).toUpperCase()}${lights.slice(1)}`

// Helper to toggle a boolean value
const toggle = (value, on, off) => value === on ? off : on

const updateImages = async (updateType) => {
  // Calculate the future state for preloading
  const currentTheme = document.documentElement.dataset.theme
  const currentLights = document.documentElement.dataset.lights
  
  const futureTheme = updateType === 'theme' 
    ? toggle(currentTheme, 'light', 'dark')
    : currentTheme
    
  const futureLights = updateType === 'lights'
    ? toggle(currentLights, 'off', 'on')
    : currentLights
  
  // Preload images for the future state
  const loadImages = Array.from(productImages, img => {
    const srcAttr = getSrcAttr(futureTheme, futureLights)
    return new Promise(resolve => {
      const newImg = new Image()
      newImg.onload = resolve
      newImg.onerror = resolve // Resolve even on error to not block the transition
      newImg.src = img.dataset[srcAttr]
    })
  })
  
  await Promise.allSettled(loadImages)
  
  const updateDOM = () => {
    // Update toggle states
    if (updateType === 'theme') {
      themeToggle.setAttribute('aria-pressed', !themeToggle.matches('[aria-pressed=true]'))
      document.documentElement.dataset.theme = futureTheme
    } else if (updateType === 'lights') {
      lightToggle.setAttribute('aria-pressed', !lightToggle.matches('[aria-pressed=true]'))
      document.documentElement.dataset.lights = futureLights
    }
    
    // Update image sources
    const srcAttr = getSrcAttr(futureTheme, futureLights)
    productImages.forEach(img => {
      img.src = img.dataset[srcAttr]
    })
  }
  
  if (document.startViewTransition) {
    document.startViewTransition(updateDOM)
  } else {
    updateDOM()
  }
}

themeToggle.addEventListener('click', () => updateImages('theme'))
lightToggle.addEventListener('click', () => updateImages('lights'))