import sys; sys.path.insert(0, '.')
from mixlib import Mix
D = 855.7
m = Mix(D)
# --- music: five Mixkit tracks chained with 4 s crossfades (quiet bed)
seq = [('m_614.mp3', 0.0, 160.4), ('m_184.mp3', 156.0, 229.8), ('m_188.mp3', 381.0, 226.3), ('m_168.mp3', 603.0, 142.0), ('m_148.mp3', 741.0, 114.7)]
for i, (f, at, du) in enumerate(seq):
    m.add(f, at, target=-35, dur=du, fin=0.5 if i == 0 else 4.0, fout=4.0 if i < len(seq) - 1 else 6.0, bus='music')
# --- ambient layers
m.add('x_2135.mp3', 0.0, target=-46, dur=8.3, fin=0.5, fout=1.0, loop=True)                 # underwater hum (microscope)
for (a, b) in [(40, 142), (146, 260), (342, 372), (519, 541)]:
    m.add('x_2135.mp3', a, target=-47, dur=b - a, fin=1.5, fout=1.5, loop=True)
m.add('x_1200.mp3', 303.7, target=-44, dur=37, fin=1.5, fout=1.5, loop=True)                 # island / sea breeze (Jonathan)
m.add('x_1267.mp3', 583.4, target=-44, dur=21, fin=1.5, fout=1.5, loop=True)                 # mountain wind (Methuselah)
m.add('x_1237.mp3', 604.0, target=-44, dur=39, fin=1.5, fout=1.5, loop=True)                 # forest wind (Pando)
m.add('x_1237.mp3', 822.3, target=-45, dur=15, fin=1.5, fout=1.5, loop=True)                 # Pando at sunset
m.add('x_1177.mp3', 460.0, target=-46, dur=34, fin=2, fout=2, loop=True)                     # deep hum (tardigrade, space)
# --- heartbeat: the thing inside a human; and the cancer reveal
m.add('x_494.mp3', 27.5, target=-40, dur=12.2, fin=1.5, fout=1.2)
m.add('x_494.mp3', 727.8, target=-40, dur=24, fin=1.5, fout=2.0)
# --- bubbles under cell/lab scenes
for t in (86.9, 98.5, 415.1, 693.0, 183.8):
    m.add('x_1321.mp3', t, target=-42, dur=5.5, fin=0.1, fout=1.0)
for t in (88.2, 90.6, 92.9, 421.2, 694.4, 696.5):
    m.add('x_2999.mp3', t, target=-42, fout=0.5)
# --- chimes under key cards / titles
chimes = [5.6, 41.7, 57.3, 67.9, 88.2, 95.4, 145.3, 164.5, 193.8, 220.9, 263.7, 276.4, 306.4, 342.8, 385.5, 396.5, 415.4, 457.4, 463.7, 515.7, 525.6, 541.6, 583.4, 604.0, 628.0, 643.1, 661.5, 680.0, 697.3, 727.8, 741.3, 752.7, 760.0, 804.2, 837.5, 841.9]
for t in chimes:
    m.add('x_3108.mp3', t, target=-43, fout=0.8)
# --- low whooshes on big cuts
for t in (16.2, 39.9, 142.3, 259.6, 385.4, 457.2, 680.0, 760.0, 837.3):
    m.add('x_2604.mp3', t - 0.8, target=-41, fout=0.6)
m.add('x_498.mp3', 66.8, target=-38, fout=0.8)     # "КОНЕЦ"
m.add('x_498.mp3', 373.4, target=-38, fout=0.8)    # Ming dies
m.add('x_2585.mp3', 745.6, target=-36, fout=0.3)   # switch
print(m.render('vo.wav', 'final_mix.wav', duck_db=8.0, end_fade=2.0))
