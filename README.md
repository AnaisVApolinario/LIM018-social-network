# 🐾 Patitas Preciosas

### Una red social creada para las personas amantes de los animales

[**Ver la página en vivo →**](https://anaisvapolinario.github.io/LIM018-social-network/)

<p align="center">
  <img src="doc/capturas/01-bienvenida.png" alt="Pantalla de bienvenida" width="240">
  <img src="doc/capturas/04-inicio.png" alt="Pantalla de inicio con publicaciones" width="240">
  <img src="doc/capturas/05-publicar-con-foto.png" alt="Crear una publicación con foto" width="240">
</p>

Patitas Preciosas nace como una iniciativa para que menos animales sufran en las calles. Permite
que cualquier persona comparta una historia, pida ayuda o busque un hogar para un perrito o gatito,
y que la comunidad pueda ver, reaccionar y ayudar.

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
| <img src="doc/capturas/02-registro.png" width="220" alt="Registro"> | <img src="doc/capturas/03-login.png" width="220" alt="Login"> | <img src="doc/capturas/06-perfil.png" width="220" alt="Perfil"> |

| Editar perfil | Veterinarias |
|:---:|:---:|
| <img src="doc/capturas/07-editar-perfil.png" width="220" alt="Editar perfil"> | <img src="doc/capturas/08-veterinarias.png" width="220" alt="Veterinarias"> |

### Versión escritorio

![Inicio en escritorio](doc/capturas/09-escritorio.png)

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
## Historias de usuario

<details>
<summary><strong>HU 1: Interfaz de usuario</strong></summary>

Yo como usuario de Patitas Preciosas quiero acceder a una página amigable, donde pueda visualizar las opciones de logueo con facilidad.

**Criterios de aceptación**

* Tiene que existir una interfaz amigable y fácil de acceder.
* Debe tener opciones de registro y de login.
* Debe tener la opción de loguearse con la cuenta de Google.

</details>

<details>
<summary><strong>HU 2: Registro de usuario</strong></summary>

Yo como usuario amante de los animales quiero poder registrarme fácilmente con un correo electrónico y contraseña, de tal forma que pueda loguearme siempre.

**Criterios de aceptación**

* Tiene que tener un enlace que me dirija a la sección de registro.
* Tiene que haber campos vacíos que indiquen qué datos ingresar (nombre, correo electrónico, contraseña y confirmación de contraseña).
* El correo electrónico debe ser único.
* La contraseña debe tener al menos 6 caracteres.
* Si el usuario intenta registrarse con un correo existente, debe mostrarse un mensaje indicando que el correo ya existe y que pruebe con otro.
* Todos los campos deben estar completos; de lo contrario se muestra un mensaje en cada campo faltante.
* Debe tener un botón visible para completar el registro.

</details>

<details>
<summary><strong>HU 3: Login de usuario</strong></summary>

Yo como usuario quiero loguearme y tener mi cuenta personalizada para poder compartir con la comunidad.

**Criterios de aceptación**

* El usuario tendrá una vista amigable de login.
* Tiene que tener una imagen relacionada con la red social.
* Debe tener campos donde ingresar correo y contraseña.
* Debe tener un botón con el logo de Google para ingresar directamente con esa cuenta.
* No debe dejar ingresar si el correo o la contraseña son incorrectos.
* Debe mostrar un texto de error si los datos son incorrectos o algún campo está vacío.
* Debe permitir recuperar la contraseña.

</details>

<details>
<summary><strong>HU 4: Interfaz de inicio</strong></summary>

Yo como usuario quiero ver todas las publicaciones de los usuarios para poder interactuar con ellos.

**Criterios de aceptación**

* Debe tener un encabezado donde pueda acceder a mi perfil.
* Deben estar listadas las publicaciones de los usuarios, de la más reciente a la más antigua.
* Cada publicación muestra cuándo fue creada.
* Debe permitirme dar me gusta a las publicaciones que me interesan.
* Debe tener un botón para crear mis publicaciones.
* Debe contar con una barra de navegación con las opciones importantes.

</details>

<details>
<summary><strong>HU 5: Crear publicaciones</strong></summary>

Yo como usuario de esta red social quiero crear mis propias publicaciones para compartir con la comunidad.

**Criterios de aceptación**

* Botón de crear publicación accesible a la vista del usuario.
* Debe mostrarse en una ventana modal, sin llevarme a otra página.
* Botón de publicar visible.
* Botón de cerrar fácil de identificar.
* Cada publicación debe mostrar su fecha.

</details>

<details>
<summary><strong>HU 6: Editar publicaciones</strong></summary>

Yo como usuario de Patitas Preciosas quiero poder editar mis publicaciones para mantener actualizada a mi comunidad o corregir algún error.

**Criterios de aceptación**

* El botón de editar debe estar accesible en mis publicaciones.
* Debe mostrarse dentro de una ventana modal.
* Botón de guardar fácil de identificar.
* Debe actualizarse al instante la edición.

</details>

<details>
<summary><strong>HU 7: Eliminar publicaciones</strong></summary>

Yo como usuario quiero poder eliminar una publicación para que mi perfil no esté lleno de ellas.

**Criterios de aceptación**

* Debe ser visible y fácil de reconocer.
* Debe pedir confirmación antes de borrar.
* Debe actualizarse al instante la eliminación.

</details>

<details>
<summary><strong>HU 8: Dar y quitar me gusta</strong></summary>

Yo como usuario quiero interactuar con los usuarios de Patitas Preciosas para hacerles saber que me gustaron sus publicaciones.

**Criterios de aceptación**

* Al presionar el botón de me gusta, este debe pintarse e incrementar el contador.
* Si se quita el me gusta, debe despintarse y el contador debe descender automáticamente.

</details>

<details>
<summary><strong>HU 9: Cerrar sesión</strong></summary>

Yo como usuario fan de los animales quiero cerrar sesión con facilidad para terminar mi navegación en la red social.

**Criterios de aceptación**

* El botón de cerrar sesión debe estar dentro del perfil.
* Debe ser fácil de reconocer.

</details>

<details>
<summary><strong>HU 10: Subir fotos (nueva)</strong></summary>

Yo como usuario quiero agregar una foto a mi publicación para que la comunidad vea al animalito que necesita ayuda o un hogar.

**Criterios de aceptación**

* Debo poder elegir una foto al crear o editar una publicación.
* Debo ver una vista previa y poder quitarla antes de publicar.
* Solo se aceptan imágenes JPG, PNG o WEBP; si el archivo no es válido, se muestra un mensaje claro.
* La foto se optimiza automáticamente para que cargue rápido.

</details>

<details>
<summary><strong>HU 11: Editar mi perfil (nueva)</strong></summary>

Yo como usuario quiero personalizar mi perfil con mi foto, nombre y una breve descripción para que la comunidad me conozca.

**Criterios de aceptación**

* Debo poder cambiar mi foto, mi nombre y mi descripción.
* Los cambios deben verse también en mis publicaciones.
* Debo ver cuántas publicaciones y cuántos me gusta he recibido.

</details>



### 🐾 Cuidemos a los animalitos

![ Cuidemos a los animalitos](doc/entrada.jpg)

Rediseñado y ampliado con nuevas funcionalidades por **Anais Valverde** ✨  
*Basado en el proyecto grupal que desarrolle en Laboratoria (`LIM018`).*

