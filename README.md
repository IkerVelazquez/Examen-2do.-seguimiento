# 🧟‍♂️ BRAINIAC

Un juego 2D desarrollado con **HTML5 Canvas y JavaScript puro**, donde debes sobrevivir a oleadas de zombies mientras mejoras tu arma, encadenas combos y aprovechas power-ups.

---

## 🎮 Características

* 🔫 Sistema de disparo con control de mouse
* 🧟‍♂️ Múltiples tipos de enemigos:

  * Zombie normal
  * Zombie rápido
  * Zombie tanque
* 📈 Sistema de niveles progresivo
* ⚡ Power-ups dinámicos:

  * Tiempo lento
  * Daño x2
  * Disparo rápido
  * Curación
  * Nuke (elimina todos los enemigos)
* 💥 Sistema de combos tipo arcade:

  * Double Kill
  * Triple Kill
  * Overkill
  * Killtacular, Killtrocity, etc.
* 🔊 Sistema avanzado de audio con **object pooling**
* 🩸 Efectos visuales:

  * Sangre animada
  * Screen shake
  * Flash de pantalla
  * Texto flotante con glow
* 👤 NPCs (humanos) que debes proteger

---

## 🧠 Tecnologías utilizadas

* HTML5 Canvas
* JavaScript (Vanilla)
* Audio API (HTMLAudioElement)
* Programación orientada a objetos
* Optimización con:

  * Object Pooling (balas y sonidos)
  * Renderizado eficiente
  * Control de UI por intervalos

---

## 🕹️ Cómo jugar

1. Haz clic en **Start**
2. Apunta con el mouse
3. Haz clic para disparar
4. Elimina zombies antes de que te alcancen
5. Evita disparar a los humanos ⚠️
6. Sobrevive el mayor número de niveles posible

---

## 📊 Mecánicas importantes

### 🔁 Niveles

* Cada nivel aumenta:

  * Vida de enemigos
  * Velocidad
  * Daño
* Cada cierto nivel obtienes mejoras de arma

### 🔗 Combos

* Mata enemigos rápidamente para activar combos
* Mientras más rápido mates, mayor el bonus

### 💊 Power-ups

Se activan automáticamente al recogerlos:

* 🔵 Slow → Ralentiza enemigos
* 🔴 Damage → Duplica daño
* 🟢 Heal → Recupera vida
* 🟡 Fire Rate → Disparo más rápido
* ⚪ Nuke → Elimina todos los zombies

---

## 🚀 Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/tu-usuario/tu-repo.git
```

2. Abre el proyecto:

```bash
cd tu-repo
```

3. Ejecuta el archivo:

```bash
index.html
```

---

## 📁 Estructura del proyecto

```
/project
│── index.html
│── style.css
│── script.js
│── /resources
│     ├── player.png
│     ├── zombie_normal.png
│     ├── zombie_fast.png
│     ├── zombie_tank.png
│     ├── sounds/
│     └── background.png
```

---

## ⚙️ Optimizaciones implementadas

* Pool de balas (bullet pooling)
* Pool de sonidos (sound pooling)
* Eliminación de objetos inactivos
* Control de FPS con `requestAnimationFrame`
* Reducción de actualizaciones de UI

---

## 🧩 Posibles mejoras futuras

* 🎯 Sistema de armas múltiples
* 🧠 IA más avanzada para enemigos
* 🌍 Mapas diferentes
* 💾 Guardado de progreso
* 🧑‍🤝‍🧑 Modo multijugador
* 🏆 Sistema de logros

---

## 📸 Preview

*(Aquí puedes agregar screenshots o GIFs del juego)*

---

## 👨‍💻 Autor

Desarrollado por **Iker Velázquez**
Estudiante de Ingeniería en Sistemas Computacionales 💻

---

## 📄 Licencia

Este proyecto es de uso libre para fines educativos y personales.

---

## ⭐ ¡Apóyame!

Si te gustó el proyecto, dale una estrella ⭐ en GitHub y compártelo 🙌
