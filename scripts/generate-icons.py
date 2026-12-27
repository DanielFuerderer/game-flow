"""Generate installable Game-Flow icons without third-party dependencies."""
import struct
import zlib
from pathlib import Path

def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)

def icon(size):
    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            u, v = (x + .5) / size, (y + .5) / size
            rgb = (18, 30, 52)
            # Two overlapping playing cards, within the maskable safe zone.
            for cx, cy, angle, color in [(0.43, 0.48, -0.22, (77, 116, 218)), (0.57, 0.52, 0.18, (237, 244, 255))]:
                import math
                a, b = u-cx, v-cy
                px = a*math.cos(angle)+b*math.sin(angle)
                py = -a*math.sin(angle)+b*math.cos(angle)
                dx, dy = max(abs(px)-.115, 0), max(abs(py)-.17, 0)
                if dx*dx+dy*dy <= .035**2:
                    rgb = color
                    if color[0] == 237 and abs(px)+abs(py) < .083:
                        rgb = (56, 105, 233)
            rows.extend(rgb)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size,size,8,2,0,0,0)) + chunk(b"IDAT", zlib.compress(rows,9)) + chunk(b"IEND", b"")
    Path(f"icon-{size}.png").write_bytes(data)

for size in (192, 512):
    icon(size)
