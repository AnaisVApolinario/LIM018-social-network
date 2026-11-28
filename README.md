# 🐾 Patitas Preciosas

### Una red social creada para las personas amantes de los animales

[**Ver la página en vivo →**](https://anaisvapolinario.github.io/LIM018-social-network/)

<p align="center">
  <img src="imgReadme/capturas/01-bienvenida.png" alt="Pantalla de bienvenida" width="240">
  <img src="imgReadme/capturas/04-inicio.png" alt="Pantalla de inicio con publicaciones" width="240">
  <img src="imgReadme/capturas/05-publicar-con-foto.png" alt="Crear una publicación con foto" width="240">
</p>

Patitas Preciosas nace como una iniciativa para que menos animales sufran en las calles. Permite
que cualquier persona comparta una historia, pida ayuda o busque un hogar para un perrito o gatito,
y que la comunidad pueda ver, reaccionar y ayudar.
## Estructura del proyecto

```text
src/
├── index.html
├── main.js                  # arranque y escucha de rutas
├── style.css                # estilos base (colores, botones, formularios, publicaciones)
├── modal.css                # ventanas modales, selector de fotos y avisos
├── media.css                # ajustes para pantallas grandes
├── viewControler/
│   └── rutas.js             # router por hash + protección de rutas
├── componente/
│   ├── welcome.js           # bienvenida
│   ├── login.js             # inicio de sesión
│   ├── registro.js          # registro
│   ├── home.js              # inicio y crear publicación
│   ├── postFeed.js          # lista de publicaciones (compartida por Inicio y Perfil)
│   ├── imagePicker.js       # selector de fotos con vista previa
│   ├── profile.js           # perfil
│   ├── servicios.js         # veterinarias
│   ├── nav.js               # barra superior e inferior
│   ├── error404.js          # página no encontrada
│   └── utils.js             # validaciones, avisos, seguridad
├── firebaseconfig/
│   ├── firebase.js          # configuración
│   ├── auth.js              # autenticación
│   └── post.js              # Firestore: usuarios y publicaciones
└── lib/
    ├── icons.js             # iconos SVG
    └── images.js            # compresión de imágenes
```
## Funcionalidades

* **Registro e inicio de sesión** con correo y contraseña, o con cuenta de Google.
* **Verificación de correo**: la cuenta se usa recién cuando la persona confirma su correo.
* **Recuperar contraseña** desde el login.
* **Publicaciones** en tiempo real: crear, editar y eliminar (con confirmación).
* **Subir fotos** en las publicaciones. La imagen se reduce y comprime en el navegador antes de guardarse.
* **Me gusta**: dar y quitar, con contador.
* **Fechas relativas** ("hace 5 minutos", "ayer") y marca de "editado".
* **Perfil editable**: foto, nombre y una breve descripción, con estadísticas (publicaciones y me gusta recibidos).
* **Veterinarias**: buscador por nombre o distrito, y botones para llamar o abrir el mapa.
* **Rutas protegidas**: Inicio, Perfil y Veterinarias solo se abren con la sesión iniciada.
* **Diseño responsive**, pensado primero para celular.

## Cómo ingresar

La aplicación no trae usuarios ni contraseñas de prueba: cada persona crea su propia cuenta.

1. Entra a la [página](https://anaisvapolinario.github.io/LIM018-social-network/) y presiona **Regístrate**.
2. Completa nombre, correo y una contraseña de al menos 6 caracteres.
3. Revisa tu bandeja de entrada (y la carpeta de spam) y haz clic en el enlace de verificación.
4. Vuelve y presiona **Iniciar sesión** con ese correo y contraseña.

También puedes entrar directamente con **Continuar con Google**, sin verificar correo.
Si olvidaste tu contraseña, escribe tu correo en el login y presiona **¿Olvidaste tu contraseña?**.

## Capturas

### Versión móvil

| Registro | Login | Perfil |
|:---:|:---:|:---:|
| <img src="imgReadme/capturas/02-registro.png" width="220" alt="Registro"> | <img src="imgReadme/capturas/03-login.png" width="220" alt="Login"> | <img src="imgReadme/capturas/06-perfil.png" width="220" alt="Perfil"> |

| Editar perfil | Veterinarias |
|:---:|:---:|
| <img src="imgReadme/capturas/07-editar-perfil.png" width="220" alt="Editar perfil"> | <img src="imgReadme/capturas/08-veterinarias.png" width="220" alt="Veterinarias"> |

### Versión escritorio

![Inicio en escritorio](imgReadme/capturas/09-escritorio.png)

## Tecnologías

* HTML, CSS y JavaScript (módulos ES, sin frameworks)
* [Firebase](https://firebase.google.com/) 9: Authentication y Cloud Firestore
* Jest para las pruebas, ESLint, Stylelint y HTMLHint para la calidad del código
* GitHub Pages para la publicación

## Cómo ejecutarlo

```bash
# 1. Clona el repositorio
git clone https://github.com/AnaisVApolinario/LIM018-social-network.git
cd LIM018-social-network

# 2. Instala las dependencias
npm install

# 3. Inicia el servidor local (la terminal te indicará la dirección, por ejemplo http://localhost:3000)
npm start
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm test` | Revisa HTML, JS y CSS, y corre las pruebas de Jest con cobertura |
| `npm run eslint` | Revisa el estilo del código JavaScript |
| `npm run deploy` | Publica la carpeta `src` en GitHub Pages |
