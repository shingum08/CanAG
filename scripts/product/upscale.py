import torch,cv2,numpy as np,torch.nn as nn,torch.nn.functional as F
class N(nn.Module):
    def __init__(s,f=64,n=32):
        super().__init__();b=[nn.Conv2d(3,f,3,1,1),nn.PReLU(f)]
        for _ in range(n): b+=[nn.Conv2d(f,f,3,1,1),nn.PReLU(f)]
        s.body=nn.ModuleList(b+[nn.Conv2d(f,48,3,1,1)]);s.up=nn.PixelShuffle(4)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=4,mode='nearest')
m=N();m.load_state_dict(torch.load('sr.pth',map_location='cpu',weights_only=True)['params']);m.eval()
for n in 'abc':
    x=torch.from_numpy(cv2.imread(n+'_c.png')[:,:,::-1].copy()).permute(2,0,1)[None].float()/255
    with torch.no_grad(): y=m(x)[0].clamp(0,1).permute(1,2,0).numpy()
    cv2.imwrite(n+'_x4.png',(y[:,:,::-1]*255).round().astype(np.uint8));print(n,y.shape)
