from pathlib import Path
import argparse,json,time,math
import numpy as np
import vtk
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
from vtk.util.numpy_support import vtk_to_numpy
from turntable_visual_hull import write_glb,segment

parser=argparse.ArgumentParser(description='Refine a visual hull without overwriting the raw mesh')
parser.add_argument('raw_dir',type=Path)
parser.add_argument('--reduction',type=float,default=.65)
parser.add_argument('--iterations',type=int,default=12)
parser.add_argument('--pass-band',type=float,default=.08)
args=parser.parse_args()
if not 0<=args.reduction<1 or not 0<=args.iterations<=100 or not 0<args.pass_band<1:
    parser.error('Refinement parameters outside supported limits')
out=args.raw_dir
refined=out/'refined'
refined.mkdir(exist_ok=True)
report=json.loads((out/'report.json').read_text())
reader=vtk.vtkPLYReader();reader.SetFileName(str(out/'hull.ply'));reader.Update()
raw=reader.GetOutput()

conn=vtk.vtkPolyDataConnectivityFilter();conn.SetInputData(raw);conn.SetExtractionModeToLargestRegion();conn.Update()
clean=vtk.vtkCleanPolyData();clean.SetInputConnection(conn.GetOutputPort());clean.Update()
large=clean.GetOutput()

smooth=vtk.vtkWindowedSincPolyDataFilter();smooth.SetInputData(large);smooth.SetNumberOfIterations(args.iterations);smooth.SetPassBand(args.pass_band);smooth.NormalizeCoordinatesOn();smooth.FeatureEdgeSmoothingOff();smooth.BoundarySmoothingOff();smooth.Update()
smoothed=smooth.GetOutput()

decimate=vtk.vtkQuadricDecimation();decimate.SetInputData(smoothed);decimate.SetTargetReduction(args.reduction);decimate.VolumePreservationOn();decimate.Update()
demo=decimate.GetOutput()
write_glb(demo,refined/'hull-clean-demo.glb')
ply=vtk.vtkPLYWriter();ply.SetFileName(str(refined/'hull-clean.ply'));ply.SetInputData(smoothed);ply.SetFileTypeToBinary();ply.Write()

def projected_iou(mesh,idx):
    points=vtk_to_numpy(mesh.GetPoints().GetData())
    faces=vtk_to_numpy(mesh.GetPolys().GetData()).reshape(-1,4)[:,1:]
    p=report['parameters'];angle=2*math.pi*(idx/p['fps'])/report['video_duration_s']
    pp=p['pixels_per_unit']
    u=p['cx_px']+pp*(points[:,0]*math.cos(angle)+points[:,2]*math.sin(angle))
    v=p['bottom_px']-pp*points[:,1]
    uv=np.column_stack((u,v)).astype(np.int32)
    frame=out/'frames'/f'frame-{idx+1:03d}.jpg'
    mask=segment(frame,p['foreground_max_rgb_threshold'])
    image=Image.new('1',(mask.shape[1],mask.shape[0]));draw=ImageDraw.Draw(image)
    for f in faces:draw.polygon([tuple(uv[x]) for x in f],fill=1)
    pred=np.asarray(image,dtype=bool)
    pred=ndi.binary_fill_holes(pred)
    return np.count_nonzero(pred & mask)/np.count_nonzero(pred | mask)

held=list(range(0,report['frames_extracted'],report['parameters']['holdout_stride']))
t0=time.perf_counter()
raw_iou=[projected_iou(raw,i) for i in held]
clean_iou=[projected_iou(demo,i) for i in held]
result={'raw_vertices':raw.GetNumberOfPoints(),'raw_faces':raw.GetNumberOfPolys(),
'largest_faces':large.GetNumberOfPolys(),'smooth_faces':smoothed.GetNumberOfPolys(),
'demo_faces':demo.GetNumberOfPolys(),'demo_bytes':(refined/'hull-clean-demo.glb').stat().st_size,
'raw_mesh_iou':{'mean':float(np.mean(raw_iou)),'values':raw_iou},
'clean_demo_iou':{'mean':float(np.mean(clean_iou)),'values':clean_iou},
'evaluation_seconds':time.perf_counter()-t0,'raw_preserved':True,
'reduction':args.reduction,'smoothing_iterations':args.iterations,'smoothing_pass_band':args.pass_band}
(refined/'report.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
