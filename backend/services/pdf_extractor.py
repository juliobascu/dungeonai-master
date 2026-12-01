import pypdf
try:
    import fitz  # PyMuPDF
    HAS_PYMUPDF = True
except ImportError:
    HAS_PYMUPDF = False
    print("Warning: PyMuPDF no está instalado. La extracción de imágenes no funcionará.")
from typing import Optional, List, Dict, Any
import io
import base64
try:
    from PIL import Image
    HAS_PIL = True
except ImportError:
    HAS_PIL = False
    print("Warning: Pillow no está instalado. La extracción de imágenes no funcionará.")
import os
import uuid


async def extract_text_from_pdf(pdf_file: bytes) -> str:
    """
    Extrae el texto de un archivo PDF.
    
    Args:
        pdf_file: Bytes del archivo PDF
        
    Returns:
        Texto extraído del PDF
    """
    try:
        pdf_reader = pypdf.PdfReader(io.BytesIO(pdf_file))
        text = ""
        
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        return text
    except Exception as e:
        raise Exception(f"Error al extraer texto del PDF: {str(e)}")


async def extract_images_from_pdf(pdf_file: bytes) -> List[Dict[str, Any]]:
    """
    Extrae imágenes del PDF y las convierte a base64.
    
    Args:
        pdf_file: Bytes del archivo PDF
        
    Returns:
        Lista de diccionarios con información de las imágenes
    """
    if not HAS_PYMUPDF or not HAS_PIL:
        print("[WARNING] PyMuPDF o Pillow no están instalados. No se pueden extraer imágenes.")
        return []
    
    images = []
    try:
        pdf_document = fitz.open(stream=pdf_file, filetype="pdf")
        
        for page_num in range(len(pdf_document)):
            page = pdf_document[page_num]
            image_list = page.get_images()
            
            for img_index, img in enumerate(image_list):
                try:
                    # Obtener la imagen
                    xref = img[0]
                    base_image = pdf_document.extract_image(xref)
                    image_bytes = base_image["image"]
                    image_ext = base_image["ext"]
                    
                    # Convertir a base64
                    image_base64 = base64.b64encode(image_bytes).decode('utf-8')
                    
                    # Obtener dimensiones
                    image_obj = Image.open(io.BytesIO(image_bytes))
                    width, height = image_obj.size
                    
                    # Filtrar imágenes muy pequeñas (probablemente iconos)
                    if width < 100 or height < 100:
                        continue
                    
                    images.append({
                        "id": str(uuid.uuid4()),
                        "page": page_num + 1,
                        "index": img_index,
                        "data": image_base64,
                        "format": image_ext,
                        "width": width,
                        "height": height,
                        "size": len(image_bytes),
                        "mime_type": f"image/{image_ext}" if image_ext != "jpg" else "image/jpeg"
                    })
                except Exception as e:
                    print(f"Error extrayendo imagen {img_index} de página {page_num}: {str(e)}")
                    continue
        
        pdf_document.close()
        return images
        
    except Exception as e:
        print(f"Error al extraer imágenes del PDF: {str(e)}")
        return []

