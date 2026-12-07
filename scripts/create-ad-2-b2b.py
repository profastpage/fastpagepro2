import json
import requests

TOKEN = 'EAAWPAv0Ig3UBS7bfbixkZCTUZAZBd4NEm3cau7CydehJ8xdXSXZAU0KVLQcTIe5AZCNOc3BDRe2yO7ETMiEhVRObn0p4y5s0a9mQDf94BX9A0P3lCNSqBeWTOMCQu2zLbwebjqUPfB9kMkH6R83chkFI6s3VOkc8pmka6XAKZBzHjm8ZBX4ZBTbuMhQMODDO631aX30cooZAhHcBh3GEEHeXm8Rin4UjT7qFcC51vQinZB6dsu1qqfcegrt4R4cTwtKKu6Wd4pgaqneFZAJng9ZAblhOxW7rAQZDZD'
AD_ACC = 'act_1591277635233096'
PAGE_ID = '934442233097125'
ADSET_ID = '120250146270850446'
IMAGE_PATH = 'public/images/ads/anuncio-catalogo-b2b-700.png'
API_VER = 'v21.0'
BASE_URL = f'https://graph.facebook.com/{API_VER}'

def deploy_ad_2():
    # 1. Subir imagen a Meta
    print("1. Subiendo Imagen a Meta...")
    url_upload = f"{BASE_URL}/{AD_ACC}/adimages"
    files = {'filename': open(IMAGE_PATH, 'rb')}
    r = requests.post(url_upload, params={'access_token': TOKEN}, files=files)
    upload_res = r.json()
    if 'images' not in upload_res:
        print("Error subiendo imagen:", upload_res)
        return
    
    file_key = list(upload_res['images'].keys())[0]
    image_hash = upload_res['images'][file_key]['hash']
    print(f"[OK] Imagen subida. Hash: {image_hash}")

    # 2. Crear AdCreative
    print("2. Creando Creativo para Anuncio 2...")
    ad_copy = """¿Buscas posicionar la imagen corporativa de tu empresa con una página web moderna y confiable? 🏢✨

En FastPage Pro desarrollamos plataformas web institucionales y comerciales de alto rendimiento para empresas que necesitan proyectar seriedad y captar clientes calificados.

💼 Soluciones Web Profesionales Desde S/ 700 PEN:
🏨 Hotelería, Turismo y Agencias de Viaje
🚚 Empresas de Transporte, Carga y Logística
🤝 Consultoras, Firmas Legales y Servicios Empresariales
🌴 Clubes, Centros de Eventos y Recreacionales

✅ Incluye:
• Dominio .com por 1 año y correos corporativos
• Botón directo a WhatsApp para cotizaciones inmediatas
• Carga ultrarrápida y certificado SSL de seguridad
• Adaptabilidad total a celulares, tablets y computadoras

⏱️ Tiempo de entrega: 5 a 7 días hábiles.
💳 Forma de pago: 50% de inicio y 50% contraentrega.

👉 Toca el botón "Enviar mensaje" para ver los modelos de tu sector y cotizar hoy mismo."""

    object_story_spec = {
        'page_id': PAGE_ID,
        'link_data': {
            'image_hash': image_hash,
            'link': 'https://www.facebook.com/' + PAGE_ID,
            'message': ad_copy,
            'call_to_action': {
                'type': 'WHATSAPP_MESSAGE'
            }
        }
    }

    creative_payload = {
        'name': 'CREATIVO 2 - B2B Y TURISMO 700',
        'object_story_spec': json.dumps(object_story_spec)
    }
    r = requests.post(f"{BASE_URL}/{AD_ACC}/adcreatives", params={'access_token': TOKEN}, data=creative_payload)
    creative_data = r.json()
    if 'error' in creative_data:
        print("Error en Creativo:", creative_data)
        return
    creative_id = creative_data['id']
    print(f"[OK] Creativo 2 Creado: ID {creative_id}")

    # 3. Crear Anuncio dentro del AdSet existente
    print("3. Publicando Anuncio 2 dentro de la campaña...")
    ad_payload = {
        'name': 'ANUNCIO 2 - B2B EMPRESAS Y TURISMO 700',
        'adset_id': ADSET_ID,
        'creative': json.dumps({'creative_id': creative_id}),
        'status': 'ACTIVE'
    }
    r = requests.post(f"{BASE_URL}/{AD_ACC}/ads", params={'access_token': TOKEN}, data=ad_payload)
    ad_data = r.json()
    if 'error' in ad_data:
        print("Error en Anuncio 2:", ad_data)
        return
    ad_id = ad_data['id']
    print(f"[EXITO] ANUNCIO 2 PUBLICADO CON EXITO! ID: {ad_id}")

if __name__ == '__main__':
    deploy_ad_2()
