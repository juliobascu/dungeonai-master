'use client'

import { useState, useEffect } from 'react'
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react'

interface PDFUploadProps {
  onUploadComplete: (campaignId: string, data: any) => void
}

export default function PDFUpload({ onUploadComplete }: PDFUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline' | 'no-api-key'>('checking')

  // Verificar estado del servidor al cargar
  useEffect(() => {
    const checkServer = async () => {
      try {
        const response = await fetch('http://localhost:8000/health')
        if (response.ok) {
          const data = await response.json()
          if (data.api_key_configured) {
            setServerStatus('online')
          } else {
            setServerStatus('no-api-key')
          }
        } else {
          setServerStatus('offline')
        }
      } catch (err) {
        setServerStatus('offline')
      }
    }
    checkServer()
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile)
        setError(null)
      } else {
        setError('Por favor, selecciona un archivo PDF')
      }
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Por favor, selecciona un archivo')
      return
    }

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('pdf_file', file)

      console.log('Enviando PDF al servidor...', file.name)

      // Crear un AbortController para timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 300000) // 5 minutos timeout

      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      console.log('Respuesta recibida:', response.status)

      if (!response.ok) {
        let errorMessage = 'Error al subir el archivo'
        try {
          const errorData = await response.json()
          errorMessage = errorData.detail || errorMessage
        } catch (e) {
          errorMessage = `Error ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log('Datos recibidos:', data)
      setResult(data)
      onUploadComplete(data.campaign_id, data)
    } catch (err: any) {
      console.error('Error en upload:', err)
      if (err.name === 'AbortError') {
        setError('El proceso está tomando demasiado tiempo. Por favor, verifica que el servidor esté funcionando y que tengas la API key configurada.')
      } else if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError('No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo en http://localhost:8000')
      } else {
        setError(err.message || 'Error al procesar el PDF')
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-dungeon-darker rounded-lg p-8 border border-dungeon-accent/20">
      <h2 className="text-2xl font-bold mb-6 text-dungeon-gold">
        Subir Campaña de D&D 5e
      </h2>

      {/* Estado del servidor */}
      {serverStatus === 'checking' && (
        <div className="bg-blue-900/30 border border-blue-500 rounded-lg p-4 mb-4 flex items-center space-x-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
          <span className="text-blue-200">Verificando conexión con el servidor...</span>
        </div>
      )}

      {serverStatus === 'offline' && (
        <div className="bg-red-900/30 border border-red-500 rounded-lg p-4 mb-4 flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
          <div className="text-red-200">
            <p className="font-semibold">Servidor no disponible</p>
            <p className="text-sm mt-1">Asegúrate de que el backend esté corriendo en http://localhost:8000</p>
            <p className="text-sm mt-1">Ejecuta: <code className="bg-red-900/50 px-1 rounded">uvicorn main:app --reload</code></p>
          </div>
        </div>
      )}

      {serverStatus === 'no-api-key' && (
        <div className="bg-yellow-900/30 border border-yellow-500 rounded-lg p-4 mb-4 flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
          <div className="text-yellow-200">
            <p className="font-semibold">API Key no configurada</p>
            <p className="text-sm mt-1">Crea un archivo <code className="bg-yellow-900/50 px-1 rounded">.env</code> en <code className="bg-yellow-900/50 px-1 rounded">backend/</code> con:</p>
            <p className="text-sm mt-1 font-mono bg-yellow-900/50 px-2 py-1 rounded">OPENAI_API_KEY=tu_api_key_aqui</p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="border-2 border-dashed border-dungeon-accent/30 rounded-lg p-8 text-center hover:border-dungeon-accent/50 transition-colors">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="hidden"
            id="pdf-upload"
            disabled={uploading}
          />
          <label
            htmlFor="pdf-upload"
            className="cursor-pointer flex flex-col items-center space-y-4"
          >
            <FileText className="w-16 h-16 text-dungeon-accent" />
            <div>
              <p className="text-lg font-semibold">
                {file ? file.name : 'Selecciona un PDF'}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Haz clic para seleccionar un archivo PDF de campaña
              </p>
            </div>
          </label>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-500 rounded-lg p-4 text-red-200">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-green-900/30 border border-green-500 rounded-lg p-4">
            <p className="text-green-200 font-semibold mb-2">
              ✅ {result.message}
            </p>
            {result.campaign_name && (
              <p className="text-green-300 text-sm">
                Campaña: {result.campaign_name}
              </p>
            )}
            <div className="mt-3 text-sm text-green-300">
              <p>Monstruos encontrados: {result.monsters?.length || 0}</p>
              <p>Items encontrados: {result.items?.length || 0}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || uploading || serverStatus === 'offline' || serverStatus === 'checking'}
          className="w-full bg-dungeon-accent hover:bg-dungeon-accent/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 transition-colors"
        >
          {uploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Procesando PDF...</span>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              <span>Subir y Procesar</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

