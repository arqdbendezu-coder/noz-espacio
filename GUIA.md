# NOZ Arquitectos · Espacio de trabajo

Guía para poner en marcha el sistema con inicio de sesión de Gmail.

## Qué incluye esta versión

| Sección | Qué hace |
|---|---|
| Panel | Obras activas, tareas pendientes y atrasadas, visitas de la semana y lo cobrado en el mes. |
| Clientes | Ficha de cada cliente con sus obras. |
| Obras | Ficha única por obra (código NOZ-AAAA-NN, tipología, etapa, estado, m², honorarios, equipo). Vistas **lista, tablero, cronograma y tarjetas**. |
| Tareas | Responsable, prioridad, fecha, estado. Filtros (pendientes, atrasadas…), “solo mías”, tablero con arrastre. |
| Agenda y visitas | Calendario mensual con visitas, vencimientos de tareas y entregas de obra. |
| Proveedores / Compras y pedidos | Proveedores por rubro, compras por obra con estado (cotizando, pedido, recibido, pagado). |
| Documentos | Planos, contratos y presupuestos por obra, con versión y **enlace a Google Drive**. |
| Finanzas | Honorarios pactados, cobrados y por cobrar en cada obra, más los cobros registrados. |
| Equipo | Enlace de invitación, aprobar o rechazar solicitudes, rol, obras asignadas y nombre para **@menciones**. |
| Ajustes | Nombre del estudio, moneda, **PIN para secciones restringidas**, respaldo en Excel/JSON e instalación como app. |

Además, en todas las secciones se puede **importar y exportar en Excel o CSV**, hay **búsqueda global**, **notificaciones** cuando alguien te menciona con @Nombre o te asigna una tarea, **tema claro u oscuro**, y la app se puede **instalar en el teléfono**.

### Roles

- **Titular** (tu Gmail): ve y controla todo.
- **Administrador/a**: igual que el titular (finanzas y equipo incluidos).
- **Arquitecto/a**: ve y edita todo salvo Finanzas, Equipo y Ajustes.
- **Colaborador/a**: solo ve las obras asignadas; edita tareas, visitas, compras y documentos, y comenta.
- **Invitado**: solo lectura de las obras asignadas (para clientes o consultores).

**Cifras solo para administración.** Los honorarios de cada obra, los cobros y los montos de compras solo los ven el titular y los administradores. Se guardan aparte (colección `cifras`) y las reglas de Firebase impiden que los demás los lean. El resto del equipo ve `••••` en lugar de los montos y, en el Panel, una carita (feliz, normal o triste) con el estado de las finanzas. En Finanzas, administración puede dejar la carita en automático o fijarla a mano. Quien registra una compra puede anotar su monto, pero después no lo ve.

El **PIN** es una capa extra: el titular marca secciones (por ejemplo Finanzas) y se pide el PIN una vez por sesión en cada dispositivo, útil en computadoras compartidas. La protección real de los datos la dan los roles y las reglas de Firebase.

## Supuestos que tomé

1. **Firebase de Google** para el inicio con Gmail y la base de datos (Firestore). Su plan gratuito (Spark) alcanza de sobra para un estudio: 50 000 lecturas y 20 000 escrituras por día.
2. **Los archivos no se suben al sistema**: cada documento guarda un enlace a Google Drive (o Dropbox). Subir archivos requiere el plan de pago de Firebase Storage; se puede agregar después.
3. Moneda inicial **S/** (se cambia en Ajustes).
4. Solo el Gmail del titular (`firebase-config.js` y `firestore.rules`) puede crear el espacio. Los demás entran solo con el enlace de invitación y tu aprobación.

## Puesta en marcha (unos 20 minutos)

### 1. Crear el proyecto de Firebase
1. Entra a <https://console.firebase.google.com> con tu Gmail y pulsa **Crear un proyecto**. Nombre sugerido: `noz-arquitectos`. Puedes desactivar Google Analytics.

### 2. Activar el inicio con Google
1. Menú **Compilación → Authentication → Comenzar**.
2. Pestaña **Método de acceso → Google → Habilitar**, elige tu correo de asistencia y guarda.

### 3. Crear la base de datos
1. **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: `southamerica-east1 (São Paulo)` (la más cercana a Lima). Modo **producción**.
3. Pestaña **Reglas**: borra lo que hay, pega el contenido completo de `firestore.rules` y pulsa **Publicar**.

### 4. Conectar la app
1. **Configuración del proyecto (engranaje) → Tus apps → icono Web `</>`**. Apodo: `NOZ`. Marca *Firebase Hosting*.
2. Copia los valores de `firebaseConfig` (apiKey, authDomain, projectId…) y pégalos en `firebase-config.js`.
3. Revisa que `NOZ_TITULAR_EMAIL` sea tu Gmail, igual que en `firestore.rules`.

### 5. Publicar en internet
**Opción A: Firebase Hosting (recomendada, queda en `noz-arquitectos.web.app`)**
1. Instala Node.js (<https://nodejs.org>) y en la terminal, dentro de esta carpeta:
   ```
   npm install -g firebase-tools
   firebase login
   firebase use --add        (elige tu proyecto)
   firebase deploy
   ```

**Opción B: sin terminal**
1. Arrastra la carpeta a <https://app.netlify.com/drop>.
2. Copia el dominio que te da Netlify y agrégalo en Firebase: **Authentication → Configuración → Dominios autorizados → Agregar dominio**.

### 6. Primer ingreso
1. Abre tu sitio y pulsa **Continuar con Google** con tu Gmail de titular: el espacio se crea vacío y listo.
2. Para cargar tus datos actuales usa **Importar** en cada sección (botón **Exportar → Plantilla vacía** te da los títulos de columna).
3. En **Equipo** copia el enlace de invitación y compártelo. Cuando alguien entre, aparecerá en *Solicitudes pendientes* para que le asignes rol y obras.

### 7. Instalar en el teléfono
- **iPhone**: abre el sitio en Safari → Compartir → *Agregar a inicio*.
- **Android**: Chrome → menú → *Instalar app*.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html`, `app.js`, `styles.css` | La aplicación. |
| `firebase-config.js` | Tu configuración de Firebase y el Gmail del titular. |
| `firestore.rules` | Reglas de seguridad por rol (pegar en Firestore). |
| `firebase.json` | Configuración para publicar con Firebase Hosting. |
| `manifest.webmanifest`, `sw.js`, `icon*` | Instalación como app y apertura sin conexión. |

Mientras `apiKey` esté vacío, la app abre en **modo demostración** con datos de ejemplo guardados solo en el navegador.
