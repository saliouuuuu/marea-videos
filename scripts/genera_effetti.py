#!/usr/bin/env python3
"""Effetti sonori sintetizzati da zero: nessun campione di terzi, nessuna licenza."""
import pathlib, wave
import numpy as np
SR = 44100
OUT = pathlib.Path(__file__).resolve().parent.parent / "public/sfx"
rng = np.random.default_rng(7)
t = lambda d: np.arange(int(SR * d)) / SR
def salva(nome, x):
    x = x / np.abs(x).max() * 0.9
    n = 200; x[-n:] *= np.linspace(1, 0, n)
    with wave.open(str(OUT / f"{nome}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
a = t(.45)
salva("colpo", np.sin(2*np.pi*(70*a+18*(1-np.exp(-a*30))))*np.exp(-a*14)
      + .5*sum(np.sin(2*np.pi*f*a)*np.exp(-a*d) for f, d in ((1870,22),(2960,30),(4310,40))) + .6*rng.normal(size=a.size)*np.exp(-a*90))
a = t(.5)
salva("boing", np.sin(2*np.pi*np.cumsum(260+90*np.sin(2*np.pi*11*a)*np.exp(-a*4)+120*a)/SR)*np.exp(-a*6))
a = t(.5); r = rng.normal(size=a.size); y = np.zeros_like(r); s = 0.
for i, c in enumerate(.02+.22*np.sin(np.pi*a/.5)**2):
    s += c*(r[i]-s); y[i] = s
salva("onda", y*np.sin(np.pi*a/.5)**2)
a = t(.12); salva("pop", np.sin(2*np.pi*np.cumsum(380+3200*a)/SR)*np.exp(-a*38))
a = t(.06); salva("tasto", rng.normal(size=a.size)*np.exp(-a*220)+.5*np.sin(2*np.pi*1400*a)*np.exp(-a*120))
a = t(.6); salva("giu", np.sin(2*np.pi*np.cumsum(330-260*a)/SR)*np.exp(-a*3.5)*(1+.3*np.sin(2*np.pi*7*a)))
a = t(.9); salva("squillo", sum(np.sin(2*np.pi*f*a) for f in (880,1108.7))*(np.sin(2*np.pi*11*a) > 0)*np.exp(-a*2.6))
a = t(.9); salva("ding", sum(np.sin(2*np.pi*f*np.maximum(a-d,0))*np.exp(-np.maximum(a-d,0)*6)*(a>=d) for f, d in ((659.3,0),(987.8,.09),(1318.5,.18))))
a = t(.35); salva("goccia", np.sin(2*np.pi*np.cumsum(620+900*np.minimum(a/.09,1)**2)/SR)*np.exp(-a*16)*np.minimum(a/.004,1))
a = t(4.4); r = rng.normal(size=a.size); salva("pioggia", (r-np.convolve(r,np.ones(9)/9,"same")*.7)*np.minimum(a/.02,1)*np.minimum((4.4-a)/.7,1)*(1+.15*np.sin(2*np.pi*.9*a)))
a = t(3.2); salva("rintocco", sum(v*np.sin(2*np.pi*196*r*a+i)*np.exp(-a*d) for i, (r, v, d) in enumerate(((.5,.7,.9),(1,1,1.1),(1.19,.55,1.6),(1.5,.4,2.1),(2,.6,2.4),(2.52,.25,3.4),(3.01,.2,4.5),(4.1,.12,7))))*np.minimum(a/.004,1)*np.minimum((3.2-a)/.6,1))
a = t(.22); salva("toc", (np.sin(2*np.pi*(185*a+3*(1-np.exp(-a*60))))*np.exp(-a*34)+.55*np.sin(2*np.pi*430*a)*np.exp(-a*55)+.35*rng.normal(size=a.size)*np.exp(-a*260))*np.minimum(a/.001,1))
a = t(.9); r = rng.normal(size=a.size); salva("tonfo", np.sin(2*np.pi*(52*a+9*(1-np.exp(-a*22))))*np.exp(-a*6.5)+.5*np.sin(2*np.pi*118*a)*np.exp(-a*16)+.5*np.convolve(r,np.ones(24)/24,"same")*3*np.exp(-a*20))
# Suoni da cartone animato.
a = t(1.7); f0 = 1750*np.exp(-a*.95)+45*np.sin(2*np.pi*7*a)
salva("caduta", np.sin(2*np.pi*np.cumsum(f0)/SR)*np.minimum(a/.5,1)*np.minimum((1.7-a)/.03,1))
def note(d, seq, voce):
    x = np.zeros(int(SR*d))
    for s, l, f, v in seq:
        b = t(l); i = int(s*SR); y = voce(b, f, l)*v; n = min(y.size, x.size-i); x[i:i+n] += y[:n]
    return x
nota = lambda n: 440*2**((n-69)/12)
fischio = lambda b, f, l: np.sin(2*np.pi*np.cumsum(f*(1-.05*np.exp(-b*40))+f*.011*np.sin(2*np.pi*6*b))/SR)*np.minimum(b/.03,1)*np.minimum((l-b)/.05,1)
salva("fischietta", note(1.5, [(s, l, nota(n), 1) for s, l, n in ((0,.17,79),(.19,.17,76),(.38,.17,79),(.57,.34,84),(.95,.17,83),(1.14,.32,79))], fischio))
trombone = lambda b, f, l: np.tanh(1.6*sum(np.sin(2*np.pi*k*np.cumsum(f*(1+.012*np.sin(2*np.pi*5.5*b)*(b > .15)))/SR)/k*np.exp(-k*(.16+.2*np.abs(np.sin(2*np.pi*3*b)))) for k in range(1, 9)))*np.minimum(b/.04,1)*np.minimum((l-b)/.08,1)
salva("trombone", note(1.55, [(0,.27,nota(58),1),(.29,.27,nota(57),1),(.58,.27,nota(56),1),(.87,.68,nota(55),1)], trombone))
pizzico = lambda b, f, l: (np.sin(2*np.pi*f*b)+.5*np.sin(4*np.pi*f*b)*np.exp(-b*9)+.22*np.sin(6*np.pi*f*b)*np.exp(-b*16))*np.exp(-b*(5+f/160))*np.minimum(b/.003,1)
Q = .24; bassi = (48,43,45,40,41,48,43,43); accordi = ((64,67),(62,67),(64,69),(64,67),(65,69),(64,67),(62,67),(65,71))
mel = (76,0,79,76,84,0,83,81, 79,0,76,79,81,79,77,74, 77,0,81,77,79,0,76,72, 74,76,77,79,83,0,84,0)
seq = [(i*4*Q, .6, nota(n), .9) for i, n in enumerate(bassi)]+[(i*4*Q+2*Q, .6, nota(n-5 if n > 43 else n+7), .7) for i, n in enumerate(bassi)]
seq += [(i*4*Q+k*Q, .3, nota(n), .3) for i, c in enumerate(accordi) for k in (1, 3) for n in c]+[(i*Q, .45, nota(n), .5) for i, n in enumerate(mel) if n]
salva("marcetta", note(len(mel)*Q+.4, seq, pizzico))
