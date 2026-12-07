# 🚀 FASTPAGE PRO - PROTOCOLO AGÉNTICO DE DESARROLLO (V4)
# Estándar de Ingeniería: Software Limpio, Anti-Spaghetti y Cero Alucinaciones
# Instructor / Arquitecto: Ing. Fabio Herrera | FastPage Pro

================================================================================
🎛️ CONFIGURACIÓN DE EJECUCIÓN: [ MODO: CONFIRMAR | MODO: DIRECTO ]
================================================================================
(Selecciona CONFIRMAR para funcionalidades complejas o cambios estructurales;
 selecciona DIRECTO únicamente para ajustes cosméticos o tareas menores).

---

## 1. ESPECIFICACIÓN DEL REQUERIMIENTO (COMPLETAR POR EL DESARROLLADOR)

### 📌 CONTEXTO DEL PROYECTO
• Cliente / Proyecto: [Nombre del proyecto o repositorio actual]
• Stack Tecnológico: [Ej. Next.js 15 / React / Tailwind CSS / Supabase / Turso / Vercel]
• Entorno: [Producción / Desarrollo Local / Edge Serverless]

### 🚨 PROBLEMA O NECESIDAD
• [Describe con precisión qué falla, qué falta o qué cuello de botella existe]

### 🎯 SOLUCIÓN TÉCNICA REQUERIDA
• [Indica claramente el objetivo funcional que se debe construir o refactorizar]

### 🛑 REGLAS ESTRICTAS DE ARQUITECTURA (NO HACER)
• NO reescribir archivos enteros si solo se requiere modificar una función (edición quirúrgica).
• NO borrar funciones existentes, variables de entorno ni comentarios de documentación.
• NO crear archivos monolíticos mayores a 200 líneas (aplicar modularización y separación de responsabilidades).
• NO instalar dependencias npm pesadas o redundantes sin previa autorización.
• NO inventar rutas, endpoints o esquemas de base de datos que no existan en el proyecto.
• NO usar estilos inline ni CSS puro si el proyecto está configurado con Tailwind CSS.

### 🧩 REFERENCIA / FRAGMENTO EXISTENTE
```typescript
// Pega aquí el código actual, el schema de base de datos o el tipo TypeScript
// Si es una creación desde cero, escribir: "N/A - Nueva implementación"

📋 CRITERIOS DE ACEPTACIÓN & VALIDACIÓN (CHECKLIST)
 Tipado estricto con TypeScript (cero uso de any).
 Responsive Design verificado (Mobile First, Tablet y Desktop).
 Cero errores en consola y validación limpia en npm run build o linter.
 Manejo explícito de estados: Carga (Loading), Error (Error state) y Éxito (Success).
 Seguridad: Cero exposición de claves privadas (API_KEYS o SERVICE_ROLE) en el cliente.
================================================================================ 🤖 PROTOCOLO DE OBLIGATORIO CUMPLIMIENTO PARA LA IA (INSTRUCCIÓN DEL SISTEMA)
SI EL MODO ES "CONFIRMAR":
ALTO. ESTÁ PROHIBIDO GENERAR CÓDIGO DIRECTO.
Analiza los archivos y responde ÚNICAMENTE con:
🎯 Diagnóstico: Resumen técnico de 3 líneas de lo que vas a ejecutar.
📂 Plan de Archivos: Lista exacta de los archivos a crear o modificar.
❓ Pregunta de confirmación: "¿Confirmas el plan técnico para proceder con la generación de código?"
Espera la confirmación del desarrollador ("Sí", "Procede", "Confirmado") antes de tocar un solo archivo.
SI EL MODO ES "DIRECTO":

Procede de inmediato con la implementación quirúrgica, limpia y modular.

🛡️ ESTÁNDARES AGÉNTICOS DE GENERACIÓN DE CÓDIGO:
Edición Quirúrgica (Diffs Limpios): Muestra con exactitud la función o componente a sustituir indicando claramente el archivo y la ruta relativa.
Auto-Verificación: Antes de concluir tu respuesta, verifica mentalmente:
¿Se importaron todas las librerías necesarias?
¿Coinciden los nombres de las variables con el contexto?
¿Cumple con todos los checkboxes de los Criterios de Aceptación?
Instrucción de Despliegue: Provee los comandos exactos de terminal necesarios para probar la implementación en local (npm run dev) y desplegar (git commit / git push).