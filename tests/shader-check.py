"""Optional native Mesa GLES3 shader compile (not browser/WebGL validation)."""
import ctypes as C, re, pathlib, os
os.environ.setdefault('EGL_PLATFORM','surfaceless');os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
e=C.CDLL('libEGL.so.1');g=C.CDLL('libGLESv2.so.2');I=C.c_int;P=C.c_void_p;U=C.c_uint

def bind(lib,n,r,a):
 f=getattr(lib,n);f.restype=r;f.argtypes=a;return f
get=bind(e,'eglGetDisplay',P,[P]);init=bind(e,'eglInitialize',U,[P,C.POINTER(I),C.POINTER(I)]);api=bind(e,'eglBindAPI',U,[U]);choose=bind(e,'eglChooseConfig',U,[P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I)]);surface=bind(e,'eglCreatePbufferSurface',P,[P,P,C.POINTER(I)]);context=bind(e,'eglCreateContext',P,[P,P,P,C.POINTER(I)]);make=bind(e,'eglMakeCurrent',U,[P,P,P,P]);
d=get(None);a=I();b=I();assert init(d,C.byref(a),C.byref(b)),'eglInitialize failed';assert api(0x30A0);cfg=P();cnt=I();atts=(I*13)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3038);assert choose(d,atts,C.byref(cfg),1,C.byref(cnt)) and cnt.value;surf=surface(d,cfg,(I*5)(0x3057,32,0x3056,32,0x3038));ctx=context(d,cfg,None,(I*3)(0x3098,3,0x3038));assert surf and ctx and make(d,surf,surf,ctx)
cs=bind(g,'glCreateShader',U,[U]);ss=bind(g,'glShaderSource',None,[U,I,C.POINTER(C.c_char_p),C.POINTER(I)]);comp=bind(g,'glCompileShader',None,[U]);getiv=bind(g,'glGetShaderiv',None,[U,U,C.POINTER(I)]);info=bind(g,'glGetShaderInfoLog',None,[U,I,C.POINTER(I),C.c_char_p]);cp=bind(g,'glCreateProgram',U,[]);attach=bind(g,'glAttachShader',None,[U,U]);link=bind(g,'glLinkProgram',None,[U]);gp=bind(g,'glGetProgramiv',None,[U,U,C.POINTER(I)]);pi=bind(g,'glGetProgramInfoLog',None,[U,I,C.POINTER(I),C.c_char_p]);program=cp();source=(pathlib.Path(__file__).resolve().parents[1]/'src/webgl.js').read_text();
for name,typ in [('vert3',0x8B31),('frag3',0x8B30)]:
 src=re.search(r'const '+name+r'=`(.*?)`;',source,re.S).group(1).encode();shader=cs(typ);ptr=C.c_char_p(src);ss(shader,1,C.byref(ptr),None);comp(shader);ok=I();getiv(shader,0x8B81,C.byref(ok));log=C.create_string_buffer(4096);info(shader,4096,None,log);print(name,ok.value,log.value.decode());assert ok.value;attach(program,shader)
link(program);ok=I();gp(program,0x8B82,C.byref(ok));log=C.create_string_buffer(4096);pi(program,4096,None,log);print('GLES3 link',ok.value,log.value.decode());assert ok.value
