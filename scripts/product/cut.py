import cv2,numpy as np,onnxruntime as ort
S=ort.InferenceSession('isnet.onnx')
B={'a':(300,960,900,1500),'b':(110,810,710,1340),'c':(260,910,900,1580)}
for n,(x0,y0,x1,y1) in B.items():
    im=cv2.imread(n+'.png')[y0:y1,x0:x1];r=cv2.resize(im,(1024,1024))[:,:,::-1].astype(np.float32)/255-.5
    m=S.run(None,{S.get_inputs()[0].name:r.transpose(2,0,1)[None]})[0].squeeze();m=(m-m.min())/(m.max()-m.min())
    m=cv2.resize(m,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC);cv2.imwrite(n+'_c.png',im);cv2.imwrite(n+'_m.png',np.clip(m*255,0,255).astype(np.uint8))
