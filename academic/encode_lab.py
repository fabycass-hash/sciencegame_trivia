import base64,json,io,sys
from PIL import Image,ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES=True
from visual import plates
from pathlib import Path
import hashlib
# Carpeta local con los originales de OpenStax enumerados en web/licenses.txt.
sources={'0303': ('0303_Lipid_Bilayer_With_Various_Components.jpg', '58ecc91cc7d957f1dcc1c53b9f3451182656130236076b0cb83bd6a062c26ac9'), '0312': ('0312_Animal_Cell_and_Components.jpg', '9a1a2f87c541e1caff38b0c639ffd807832d6745983301f6311455bfffc61fa5'), '0318': ('0318_Nucleus.jpg', '30cc95ec90e38486390fe542126af6ce3cf33b7caa414342ebfe025020a744b9'), '1105': ('1105_Anterior_and_Posterior_Views_of_Muscles.jpg', 'c684b1f75782efad43c22edb4c4f3a473810ec94df064bdca8b9819a219f729d'), '1206': ('1206_The_Neuron.jpg', '626691d5718e4928b4b85001dcbd2c5d47ecb5cbec57cb70b12e7f74874567d1'), '1306': ('1306_Lobes_of_Cerebral_CortexN.jpg', 'c94c06b5bfbf1ce18d71f5a6f7664432d169b51570d28f85d55b477ab411c392'), '1313': ('1313_Spinal_Cord_Cross_Section.jpg', 'fe8415b361505ba745b9063c29ad192549ecd5300ed44ae3ada0132c779da8e6'), '1916': ('1916_Leukocyte_Key.jpg', '7ea94e6b0d0daa366f7327654420c9fce63737d78ab3aacccc9a6c9d39ae67e3'), '2121': ('2121_Aorta.jpg', '8d59daf827ec5605819af260c572e63031d5a5a0f258b3b84c25a4eca13b4f48'), '2206': ('2206_The_Location_Structure_and_Histology_of_the_Thymus.jpg', '27a9bbefb1aa81d87afa41bfe14cdd6887c67f12a41bad00373e6ebcf7ca5888'), '2207': ('2207_Structure_and_Histology_of_a_Lymph_Node.jpg', '0c4aba75e9fba881597867955d3260c5404feab3a1e9cb2af010aca5a381d115'), '2312': ('2312_Gross_Anatomy_of_the_Lungs.jpg', '67a7b18d0ec991f5295d1295a40080b2a356989af995fbd43d985137c1023985'), '2420': ('2420_Large_Intestine.jpg', '43ee32da0211be818d4ae5b77b369bfef1b7aed593948f9c8655dedd89feaf78'), '804': ('804_Humerus_and_Elbow.jpg', '635c9e6bbea1237c28d81fb3808fd8e8a09ce4bbfb4d9b669e95da30fb43a175'), '810': ('810_Femur_and_Patella.jpg', 'c31f74c3e1c434be2edb1a87024bd9a15ab2e36a278071dd109def92ced4435c'), 'plant': ('Figure_04_03_01b.png', 'c4bc61caeed5b4e353c467d719bc8cb4644f180bfa87e16880bea7b33b439552'), 'bact': ('Figure_04_02_01-5016.jpg', 'a1f965b4e909dc3f7dd600058661ba1f07751748d5a53e587d568fbcebfb33c4')}
def original(key):
 name,digest=sources[key]
 path=Path(sys.argv[1])/name
 if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
  raise ValueError(f'El original cambió. Revisar coordenadas de {name}')
 return path
masks={'0312':[(56,10,137,34),(56,34,101,55),(56,55,79,78),(56,102,63,120),(259,13,297,42),(269,197,297,218),(245,219,297,245),(194,246,297,266)],'bact':[(53,33,91,54),(53,70,75,93)],'0303':[(234,19,315,33)],'0318':[(55,29,78,44)],'1306':[(29,41,58,60),(238,41,270,66)],'1206':[(209,24,252,52),(288,36,327,55)],'810':[(29,303,51,332),(29,118,44,132),(93,118,101,133)],'2206':[(35,92,78,115)],'2207':[(310,33,340,41)],'2420':[(81,218,125,240),(81,6,87,26)],'2312':[(62,230,292,240)],'2121':[(251,308,262,324)]}
from PIL import ImageDraw
imgs={}
for mode,topic,key,box,view,points in plates():
 a,b,w,h=box
 im=Image.open(original(key)).convert('RGB')
 thumb=im.copy();thumb.thumbnail((360,400))
 sx=im.width/thumb.width;sy=im.height/thumb.height
 for x,y,r,t in masks.get(key,[]):
  ImageDraw.Draw(im).rectangle((sx*x,sy*y,sx*r,sy*t),fill='white')
 im=im.crop((a*sx,b*sy,(a+w)*sx,(b+h)*sy))
 im.thumbnail((1280,1280))
 buf=io.BytesIO();im.save(buf,'WEBP',quality=94)
 imgs[key+'-'+str(a)+'-'+str(b)]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
open('web/lab-media.js','w').write('const labMedia='+json.dumps(imgs)+';')
