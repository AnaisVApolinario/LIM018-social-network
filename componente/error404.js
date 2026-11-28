export const notFoundView = () => {
  const section = document.createElement('section');
  section.classList.add('not-found');
  section.innerHTML = /* html */`
    <img src="imagenes/error404.png" alt="" class="not-found__img">
    <h1 class="not-found__title">Ups, esta página se perdió</h1>
    <p class="not-found__text">No encontramos lo que buscas, pero hay muchas patitas esperándote en el inicio.</p>
    <a class="btn btn--primary" href="#/home">Volver al inicio</a>`;
  return section;
};
