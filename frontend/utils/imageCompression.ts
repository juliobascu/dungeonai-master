/**
 * Utilidades para comprimir imágenes antes de guardarlas en localStorage
 */

export interface CompressedImage {
  data: string // base64 comprimido
  mime_type: string
  originalSize: number
  compressedSize: number
}

/**
 * Comprime una imagen reduciendo su tamaño y calidad
 */
export async function compressImage(
  file: File,
  maxWidth: number = 800,
  maxHeight: number = 800,
  quality: number = 0.7
): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (event) => {
      const img = new Image()
      
      img.onload = () => {
        // Calcular nuevo tamaño manteniendo aspect ratio
        let width = img.width
        let height = img.height
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width = width * ratio
          height = height * ratio
        }
        
        // Crear canvas y redimensionar
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        
        if (!ctx) {
          reject(new Error('No se pudo obtener contexto del canvas'))
          return
        }
        
        // Dibujar imagen redimensionada
        ctx.drawImage(img, 0, 0, width, height)
        
        // Convertir a base64 con compresión
        const mimeType = file.type || 'image/jpeg'
        const base64 = canvas.toDataURL(mimeType, quality)
        
        // Extraer solo la parte base64 (sin el prefijo data:image/...;base64,)
        const base64Data = base64.split(',')[1]
        
        resolve({
          data: base64Data,
          mime_type: mimeType,
          originalSize: file.size,
          compressedSize: base64Data.length
        })
      }
      
      img.onerror = () => reject(new Error('Error al cargar la imagen'))
      img.src = event.target?.result as string
    }
    
    reader.onerror = () => reject(new Error('Error al leer el archivo'))
    reader.readAsDataURL(file)
  })
}

/**
 * Comprueba si una imagen necesita compresión (más de 500KB)
 */
export function needsCompression(file: File): boolean {
  return file.size > 500 * 1024 // 500KB
}

