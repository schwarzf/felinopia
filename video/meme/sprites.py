# Meme-Fassung des ersten Kurzvideos: dieselben Zeichnungen, andere Pointe, im Format für 9GAG (4:5, kurz, ohne Abspann).
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
from ink import *

spec=spec_from_file_location('first',Path(__file__).parent.parent/'1/sprites.py'); first=module_from_spec(spec); spec.loader.exec_module(first)
def sprites(w): return first.sprites(w)|{
 'calm':lambda:sit(0,0,-1,look=(1,-.6),eyes='half',mouth='flat'),
 'love':lambda:thinks(405,62,240,122,w['love'],(228,128),46),
 'proud':lambda:sit(0,0,-1,look=(1,-1),eyes='big',mouth='grin')+card(2,-258,80,.95),
 'order':lambda:first.shout(330,130,w['down'],66),
 'yes':lambda:says(128,26,236,76,w['yes'],(150,92),42),
}
