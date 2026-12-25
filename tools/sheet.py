import sys
from PIL import Image
o,*ns=sys.argv[1:]
im=Image.new('RGB',(1440,405*((len(ns)+1)//2)))
for i,n in enumerate(ns): im.paste(Image.open(f'shots/{n}.jpg').resize((720,405),Image.LANCZOS),((i%2)*720,(i//2)*405))
im.save(f'shots/{o}.jpg',quality=90)
