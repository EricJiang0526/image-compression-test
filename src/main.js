const mfinit = import('./init.js');

export const mount = (props) => mfinit.then((m) => m.mount(props));
export const unmount = (props) => mfinit.then((m) => m.unmount(props));
export const bootstrap = () => mfinit.then((m) => m.bootstrap());
