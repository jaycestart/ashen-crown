import sys;from PIL import Image
o,*F=sys.argv[1:];n=len(F);w=2;im=Image.new('RGB',(1640,(n+1)//2*462))
for i,f in enumerate(F):im.paste(Image.open(f'shots/{f}.jpg').resize((820,461)),(i%2*820,i//2*462))
im.save(f'shots/{o}.jpg',quality=88)
