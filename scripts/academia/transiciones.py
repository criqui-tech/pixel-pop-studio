"""Transiciones del montaje. Recibe y entrega video YUV420 de FFmpeg, sin tocar el audio."""
import sys

import cv2
import numpy as np


WIDTH, HEIGHT = 540, 810
FRAME_BYTES = WIDTH * HEIGHT * 3 // 2
CHAPTER = 60  # 3 segundos, 20 fps
INK, LIME, PAPER = (16, 16, 16), (9, 250, 206), (243, 248, 249)  # BGR

# Números de capítulo en pantalla. Separamos secciones con una cortinilla
# y mantenemos los cambios dentro de cada sección más breves.
CUTS = {
    "demo": {2: "papel", 3: "bandas", 4: "columnas", 5: "trama", 6: "iris"},
    "cafe": {3: "papel", 6: "columnas", 9: "bandas", 12: "papel", 14: "trama"},
    "voz": {3: "columnas", 9: "trama", 14: "papel", 19: "bandas", 22: "iris"},
    "pasos": {4: "bandas", 8: "papel", 12: "columnas", 14: "trama", 18: "bandas", 21: "papel"},
    "skate": {4: "bandas", 7: "columnas", 10: "bandas", 13: "papel", 16: "bandas"},
    "camara": {2: "iris", 6: "papel", 9: "trama", 13: "iris", 15: "columnas", 18: "papel"},
    "noche": {3: "trama", 5: "bandas", 8: "columnas", 11: "papel", 16: "iris", 19: "bandas"},
}


def fields():
    """Define el orden de avance de la tinta. Las irregularidades se mueven con el borde."""
    yy, xx = np.indices((HEIGHT, WIDTH), dtype=np.float32)
    x, y = xx / WIDTH, yy / HEIGHT
    rng = np.random.default_rng(124)
    edge = np.zeros((1, WIDTH), dtype=np.float32)
    for n, weight in ((7, 14), (25, 6), (80, 4), (270, 2), (540, 1)):
        edge += cv2.resize(rng.normal(0, weight, (1, n)), (WIDTH, 1))
    curve = np.hypot(xx - WIDTH / 2, yy - HEIGHT / 2)
    dots = np.hypot(xx % 30 - 15, yy % 30 - 15) / 21
    maps = {
        "papel": 1 - y + 0.32 * x + edge / HEIGHT,
        "bandas": 1 - x + y * .32 + .16 * (np.floor(y * 6) % 3),
        "columnas": 1 - y + x * .13 + .25 * (np.floor(x * 5) % 2),
        "iris": curve,
        "trama": .6 * dots + .4 * (y + x * .45),
    }
    for key, field in maps.items():
        maps[key] = cv2.normalize(field, None, 0, 1, cv2.NORM_MINMAX)

    # Trama impresa muy sutil. No hay destellos a pantalla completa.
    pattern = (xx % 10 - 5) ** 2 + (yy % 10 - 5) ** 2 < 5
    base = np.full((HEIGHT, WIDTH, 3), INK, dtype=np.uint8)
    base[pattern] = (33, 33, 32)
    return maps, base


# Misma silueta de la marca de docs/assets/mark.svg, centrada en el origen.
LOGO = np.array([
    [18, 0], [30, 0], [30, 10], [37, 3], [45, 11], [38, 18], [48, 18],
    [48, 30], [38, 30], [45, 37], [37, 45], [30, 38], [30, 48], [18, 48],
    [18, 38], [11, 45], [3, 37], [10, 30], [0, 30], [0, 18], [10, 18],
    [3, 11], [11, 3], [18, 10],
], dtype=np.float32) - 24
PLAY = np.array([[-4, -8], [-4, 8], [8, 0]], dtype=np.float32)


def cover(frame, effect, offset):
    # El último fotograma de salida y el primero de entrada son gráficos.
    # No se introduce ni un fotograma de otra herramienta en el bucle.
    enter = offset < 0
    pos = (offset + 7) / 6 if enter else offset / 7
    progress = pos * pos * (3 - 2 * pos)
    edge = progress * 1.14 - .07
    field = masks[effect]
    dist = (edge - field) if enter else (field - edge)
    cv2.copyTo(texture, cv2.compare(dist, 0, cv2.CMP_GE), frame)
    # Dos colores viajan con el papel. La trama fragmentada ya aporta su propio ritmo.
    if effect == "trama":
        frame[(dist > 0) & (dist < .036)] = LIME
    else:
        frame[(dist > 0) & (dist < .045)] = LIME
        frame[(dist > .049) & (dist < .064)] = PAPER
    # Marca estampada solo en la parte cubierta.
    m = max(0, 1 - ((offset + .5) / 4.5) ** 2)
    if m:
        plate = texture.copy()
        rotation = cv2.getRotationMatrix2D((0, 0), -12 * (offset + .5), 3.2 * m)[:, :2]
        center = np.array([WIDTH / 2, HEIGHT / 2])
        for polygon, color in ((LOGO, LIME), (PLAY, INK)):
            points = np.rint(polygon @ rotation.T + center).astype(np.int32)
            cv2.fillPoly(plate, [points], color, cv2.LINE_AA)
        cv2.copyTo(plate, cv2.compare(dist, .067, cv2.CMP_GE), frame)


def slide(frame, offset, vertical):
    # En los cambios de herramienta, una tira lima entra con el nuevo
    # contenido. La entrada siempre deja el rótulo dentro del cuadro.
    exiting = offset < 0
    fraction = (4 + offset if exiting else 3 - offset) / 3
    shift = round(72 * fraction ** 2)
    image = frame.swapaxes(0, 1) if vertical else frame
    strip = (texture.swapaxes(0, 1) if vertical else texture)[:, :shift].copy()
    strip[:, :min(shift, 12)] = LIME
    if exiting:
        image[:, :-shift] = image[:, shift:].copy()
        image[:, -shift:] = strip
    else:
        image[:, shift:] = image[:, :-shift].copy()
        image[:, :shift] = strip[:, ::-1]


def sweep(frame, offset):
    # Para comparar tipografías y textos, la foto queda fija y una pareja
    # de bandas recorre el margen. El rótulo no se desplaza con cada estilo.
    t = (offset + 5) / 9
    for delay, width, color in ((.08, 40, INK), (0, 22, LIME)):
        y = round((t - delay) * (HEIGHT + 840)) - 400
        points = [(WIDTH, y - 280), (WIDTH - width, y - 192),
                  (WIDTH - width, y + 280), (WIDTH, y + 192)]
        cv2.fillConvexPoly(frame, np.array(points, np.int32), color, cv2.LINE_AA)


def animate(name):
    cuts = CUTS[name]
    steady = name in ("voz", "pasos", "noche")
    count = 0
    data = sys.stdin.buffer.read(FRAME_BYTES)
    while data:
        if len(data) != FRAME_BYTES:
            raise ValueError("Fotograma incompleto")
        offset = (count + CHAPTER // 2) % CHAPTER - CHAPTER // 2
        chapter = (count - offset) // CHAPTER + 1
        effect = cuts.get(chapter)
        change = -5 <= offset <= 4 if steady else -3 <= offset <= 2
        if effect:
            change = -6 <= offset <= 6
        if change and 1 < chapter <= lengths[name]:
            yuv = np.frombuffer(data, np.uint8).reshape(HEIGHT * 3 // 2, WIDTH)
            frame = cv2.cvtColor(yuv, cv2.COLOR_YUV2BGR_I420)
            if effect:
                cover(frame, effect, offset)
            elif steady:
                sweep(frame, offset)
            else:
                slide(frame, offset, chapter % 2 == 0)
            data = cv2.cvtColor(frame, cv2.COLOR_BGR2YUV_I420)
        sys.stdout.buffer.write(data)
        count += 1
        data = sys.stdin.buffer.read(FRAME_BYTES)
    if count != lengths[name] * CHAPTER:
        raise ValueError(f"{name}: se recibieron {count} fotogramas, revisa los capítulos")


if __name__ == "__main__":
    lengths = {"demo": 6, "cafe": 16, "voz": 26, "pasos": 22, "camara": 20, "skate": 20, "noche": 20}
    masks, texture = fields()
    animate(sys.argv[1])
