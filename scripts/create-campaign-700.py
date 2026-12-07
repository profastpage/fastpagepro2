import json
import requests

TOKEN = 'EAAWPAv0Ig3UBS7bfbixkZCTUZAZBd4NEm3cau7CydehJ8xdXSXZAU0KVLQcTIe5AZCNOc3BDRe2yO7ETMiEhVRObn0p4y5s0a9mQDf94BX9A0P3lCNSqBeWTOMCQu2zLbwebjqUPfB9kMkH6R83chkFI6s3VOkc8pmka6XAKZBzHjm8ZBX4ZBTbuMhQMODDO631aX30cooZAhHcBh3GEEHeXm8Rin4UjT7qFcC51vQinZB6dsu1qqfcegrt4R4cTwtKKu6Wd4pgaqneFZAJng9ZAblhOxW7rAQZDZD'
AD_ACC = 'act_1591277635233096'
PAGE_ID = '934442233097125'
WA_NUMBER = '51933667414'
IMAGE_HASH = '5a898cfd678e7414925be330e95cd552'
API_VER = 'v21.0'
BASE_URL = f'https://graph.facebook.com/{API_VER}'
CAMP_ID = '120250146224960446'

def complete_campaign():
    # 2. Crear Conjunto de Anuncios (AdSet)
    print("2. Creando AdSet...")
    targeting = {
        'geo_locations': {
            'countries': ['PE'],
            'location_types': ['home', 'recent']
        },
        'age_min': 24,
        'age_max': 65,
        'age_range': [24, 55],
        'targeting_automation': {
            'advantage_audience': 1
        }
    }
    
    adset_payload = {
        'name': 'ADSET - WHATSAPP NEGOCIOS DESDE 700',
        'campaign_id': CAMP_ID,
        'billing_event': 'IMPRESSIONS',
        'optimization_goal': 'CONVERSATIONS',
        'promoted_object': json.dumps({
            'page_id': PAGE_ID,
            'whatsapp_phone_number': WA_NUMBER
        }),
        'destination_type': 'WHATSAPP',
        'targeting': json.dumps(targeting),
        'status': 'ACTIVE'
    }
    r = requests.post(f"{BASE_URL}/{AD_ACC}/adsets", params={'access_token': TOKEN}, data=adset_payload)
    adset_data = r.json()
    if 'error' in adset_data:
        print("Error en AdSet:", adset_data)
        return
    adset_id = adset_data['id']
    print(f"[OK] AdSet Creado: ID {adset_id}")

    # 3. Crear Creativo (AdCreative)
    print("3. Creando Creativo...")
    ad_copy = """¿Tienes un negocio y todavía no tienes una página web profesional que genere confianza? 🚀

En FastPage Pro desarrollamos plataformas web modernas y ultrarrápidas, diseñadas específicamente para conseguir clientes desde Google y WhatsApp.

💼 Soluciones Llave en Mano Desde S/ 700 PEN:
🌐 Dominio .com y correos corporativos incluidos
📱 Diseño 100% adaptable a celulares y computadoras
⚡ Carga instantánea y botón directo a tu WhatsApp
🔒 Certificado de seguridad SSL
🎨 Elige entre decenas de modelos listos para tu rubro: firmas legales, clínicas, inmobiliarias, tiendas y empresas de servicios.

⏱️ Tu página lista y publicada en solo 5 a 7 días hábiles.
💳 Facilidad de pago: 50% de inicio y 50% contraentrega y conformidad.

👉 Toca el botón "Enviar mensaje" para ver nuestro catálogo en vivo y cotizar la web ideal para tu negocio hoy mismo."""

    object_story_spec = {
        'page_id': PAGE_ID,
        'link_data': {
            'image_hash': IMAGE_HASH,
            'link': 'https://www.facebook.com/' + PAGE_ID,
            'message': ad_copy,
            'call_to_action': {
                'type': 'WHATSAPP_MESSAGE'
            }
        }
    }

    creative_payload = {
        'name': 'CREATIVO - CATALOGO 700 SOLES CUADRANTE',
        'object_story_spec': json.dumps(object_story_spec)
    }
    r = requests.post(f"{BASE_URL}/{AD_ACC}/adcreatives", params={'access_token': TOKEN}, data=creative_payload)
    creative_data = r.json()
    if 'error' in creative_data:
        print("Error en Creativo:", creative_data)
        return
    creative_id = creative_data['id']
    print(f"[OK] Creativo Creado: ID {creative_id}")

    # 4. Crear Anuncio (Ad)
    print("4. Creando y publicando Anuncio...")
    ad_payload = {
        'name': 'ANUNCIO 1 - CUADRANTE CATALOGO 700',
        'adset_id': adset_id,
        'creative': json.dumps({'creative_id': creative_id}),
        'status': 'ACTIVE'
    }
    r = requests.post(f"{BASE_URL}/{AD_ACC}/ads", params={'access_token': TOKEN}, data=ad_payload)
    ad_data = r.json()
    if 'error' in ad_data:
        print("Error en Anuncio:", ad_data)
        return
    ad_id = ad_data['id']
    print(f"[EXITO] ANUNCIO PUBLICADO CON EXITO! ID: {ad_id}")

if __name__ == '__main__':
    complete_campaign()
