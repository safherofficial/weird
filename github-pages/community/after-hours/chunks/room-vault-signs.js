import{a as So}from"./chunk-ZREVBUII.js";import{a as ge}from"./chunk-PG3KV7LE.js";import{qa as ArcadeShape,ra as ArcadeExtrude,A as Ft,B as m,C as Je,E as $e,G as pe,Ga as To,H as to,Ia as wo,J as ue,Ja as be,L as eo,M as oo,N as lt,Na as Eo,O as fe,Oa as ye,P as io,Pa as Po,Q as so,R as no,S as me,U as ao,V as ro,W as lo,X as ho,Z as co,a as xt,aa as po,b as Mt,ba as uo,e as Be,f as We,g as Qe,na as fo,oa as mo,pa as _e,qa as _o,ra as bo,ta as yo,u as de,ua as go,va as xo,w as Gt,wa as Mo,x as Z}from"./chunk-YRQ7GFU4.js";var Do={type:"change"},Me={type:"start"},Ro={type:"end"},te=new $e,vo=new no,Jo=Math.cos(70*Gt.DEG2RAD),j=new m,G=2*Math.PI,g={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},xe=1e-6,ee=class extends Po{constructor(o,l=null){super(o,l),this.state=g.NONE,this.enabled=!0,this.target=new m,this.cursor=new m,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:xt.ROTATE,MIDDLE:xt.DOLLY,RIGHT:xt.PAN},this.touches={ONE:Mt.ROTATE,TWO:Mt.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new m,this._lastQuaternion=new Ft,this._lastTargetPosition=new m,this._quat=new Ft().setFromUnitVectors(o.up,new m(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ye,this._sphericalDelta=new ye,this._scale=1,this._panOffset=new m,this._rotateStart=new Z,this._rotateEnd=new Z,this._rotateDelta=new Z,this._panStart=new Z,this._panEnd=new Z,this._panDelta=new Z,this._dollyStart=new Z,this._dollyEnd=new Z,this._dollyDelta=new Z,this._dollyDirection=new m,this._mouse=new Z,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=ti.bind(this),this._onPointerDown=$o.bind(this),this._onPointerUp=ei.bind(this),this._onContextMenu=li.bind(this),this._onMouseWheel=si.bind(this),this._onKeyDown=ni.bind(this),this._onTouchStart=ai.bind(this),this._onTouchMove=ri.bind(this),this._onMouseDown=oi.bind(this),this._onMouseMove=ii.bind(this),this._interceptControlDown=hi.bind(this),this._interceptControlUp=ci.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(o){o.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=o}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Do),this.update(),this.state=g.NONE}update(o=null){let l=this.object.position;j.copy(l).sub(this.target),j.applyQuaternion(this._quat),this._spherical.setFromVector3(j),this.autoRotate&&this.state===g.NONE&&this._rotateLeft(this._getAutoRotationAngle(o)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let p=this.minAzimuthAngle,u=this.maxAzimuthAngle;
 // On touch, keep the orbit eye inside the side-wall opening. The wall spans
 // x=±7.47; the clearance also accounts for its trim and the near plane.
 // Use the spherical radius and pitch so safe yaw adapts to both camera rigs.
 if(this.clubWallClearance){
  const pitch=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi));
  const reach=this._spherical.radius*Math.sin(pitch);
  if(reach>1e-6){
   p=Math.max(p,Math.asin(Math.max(-1,Math.min(1,(-this.clubWallClearance-this.target.x)/reach))));
   u=Math.min(u,Math.asin(Math.max(-1,Math.min(1,(this.clubWallClearance-this.target.x)/reach))));
   // Drop outward momentum at the stop so reversing direction responds immediately.
   if(this._spherical.theta<p&&this._sphericalDelta.theta<0||
      this._spherical.theta>u&&this._sphericalDelta.theta>0)this._sphericalDelta.theta=0;
  }
 }
 isFinite(p)&&isFinite(u)&&(p<-Math.PI?p+=G:p>Math.PI&&(p-=G),u<-Math.PI?u+=G:u>Math.PI&&(u-=G),p<=u?this._spherical.theta=Math.max(p,Math.min(u,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(p+u)/2?Math.max(p,this._spherical.theta):Math.min(u,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let f=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let b=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),f=b!=this._spherical.radius}if(j.setFromSpherical(this._spherical),j.applyQuaternion(this._quatInverse),l.copy(this.target).add(j),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let b=null;if(this.object.isPerspectiveCamera){let w=j.length();b=this._clampDistance(w*this._scale);let q=w-b;this.object.position.addScaledVector(this._dollyDirection,q),this.object.updateMatrixWorld(),f=!!q}else if(this.object.isOrthographicCamera){let w=new m(this._mouse.x,this._mouse.y,0);w.unproject(this.object);let q=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),f=q!==this.object.zoom;let jt=new m(this._mouse.x,this._mouse.y,0);jt.unproject(this.object),this.object.position.sub(jt).add(w),this.object.updateMatrixWorld(),b=j.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;b!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(b).add(this.object.position):(te.origin.copy(this.object.position),te.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(te.direction))<Jo?this.object.lookAt(this.target):(vo.setFromNormalAndCoplanarPoint(this.object.up,this.target),te.intersectPlane(vo,this.target))))}else if(this.object.isOrthographicCamera){let b=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),b!==this.object.zoom&&(this.object.updateProjectionMatrix(),f=!0)}return this._scale=1,this._performCursorZoom=!1,f||this._lastPosition.distanceToSquared(this.object.position)>xe||8*(1-this._lastQuaternion.dot(this.object.quaternion))>xe||this._lastTargetPosition.distanceToSquared(this.target)>xe?(this.dispatchEvent(Do),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(o){return o!==null?G/60*this.autoRotateSpeed*o:G/60/60*this.autoRotateSpeed}_getZoomScale(o){let l=Math.abs(o*.01);return Math.pow(.95,this.zoomSpeed*l)}_rotateLeft(o){this._sphericalDelta.theta-=o}_rotateUp(o){this._sphericalDelta.phi-=o}_panLeft(o,l){j.setFromMatrixColumn(l,0),j.multiplyScalar(-o),this._panOffset.add(j)}_panUp(o,l){this.screenSpacePanning===!0?j.setFromMatrixColumn(l,1):(j.setFromMatrixColumn(l,0),j.crossVectors(this.object.up,j)),j.multiplyScalar(o),this._panOffset.add(j)}_pan(o,l){let p=this.domElement;if(this.object.isPerspectiveCamera){let u=this.object.position;j.copy(u).sub(this.target);let f=j.length();f*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*o*f/p.clientHeight,this.object.matrix),this._panUp(2*l*f/p.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(o*(this.object.right-this.object.left)/this.object.zoom/p.clientWidth,this.object.matrix),this._panUp(l*(this.object.top-this.object.bottom)/this.object.zoom/p.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(o){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=o:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(o){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=o:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(o,l){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let p=this.domElement.getBoundingClientRect(),u=o-p.left,f=l-p.top,b=p.width,w=p.height;this._mouse.x=u/b*2-1,this._mouse.y=-(f/w)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(o){return Math.max(this.minDistance,Math.min(this.maxDistance,o))}_handleMouseDownRotate(o){this._rotateStart.set(o.clientX,o.clientY)}_handleMouseDownDolly(o){this._updateZoomParameters(o.clientX,o.clientX),this._dollyStart.set(o.clientX,o.clientY)}_handleMouseDownPan(o){this._panStart.set(o.clientX,o.clientY)}_handleMouseMoveRotate(o){this._rotateEnd.set(o.clientX,o.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let l=this.domElement;this._rotateLeft(G*this._rotateDelta.x/l.clientHeight),this._rotateUp(G*this._rotateDelta.y/l.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(o){this._dollyEnd.set(o.clientX,o.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(o){this._panEnd.set(o.clientX,o.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(o){this._updateZoomParameters(o.clientX,o.clientY),o.deltaY<0?this._dollyIn(this._getZoomScale(o.deltaY)):o.deltaY>0&&this._dollyOut(this._getZoomScale(o.deltaY)),this.update()}_handleKeyDown(o){let l=!1;switch(o.code){case this.keys.UP:o.ctrlKey||o.metaKey||o.shiftKey?this._rotateUp(G*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),l=!0;break;case this.keys.BOTTOM:o.ctrlKey||o.metaKey||o.shiftKey?this._rotateUp(-G*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),l=!0;break;case this.keys.LEFT:o.ctrlKey||o.metaKey||o.shiftKey?this._rotateLeft(G*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),l=!0;break;case this.keys.RIGHT:o.ctrlKey||o.metaKey||o.shiftKey?this._rotateLeft(-G*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),l=!0;break}l&&(o.preventDefault(),this.update())}_handleTouchStartRotate(o){if(this._pointers.length===1)this._rotateStart.set(o.pageX,o.pageY);else{let l=this._getSecondPointerPosition(o),p=.5*(o.pageX+l.x),u=.5*(o.pageY+l.y);this._rotateStart.set(p,u)}}_handleTouchStartPan(o){if(this._pointers.length===1)this._panStart.set(o.pageX,o.pageY);else{let l=this._getSecondPointerPosition(o),p=.5*(o.pageX+l.x),u=.5*(o.pageY+l.y);this._panStart.set(p,u)}}_handleTouchStartDolly(o){let l=this._getSecondPointerPosition(o),p=o.pageX-l.x,u=o.pageY-l.y,f=Math.sqrt(p*p+u*u);this._dollyStart.set(0,f)}_handleTouchStartDollyPan(o){this.enableZoom&&this._handleTouchStartDolly(o),this.enablePan&&this._handleTouchStartPan(o)}_handleTouchStartDollyRotate(o){this.enableZoom&&this._handleTouchStartDolly(o),this.enableRotate&&this._handleTouchStartRotate(o)}_handleTouchMoveRotate(o){if(this._pointers.length==1)this._rotateEnd.set(o.pageX,o.pageY);else{let p=this._getSecondPointerPosition(o),u=.5*(o.pageX+p.x),f=.5*(o.pageY+p.y);this._rotateEnd.set(u,f)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let l=this.domElement;this._rotateLeft(G*this._rotateDelta.x/l.clientHeight),this._rotateUp(G*this._rotateDelta.y/l.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(o){if(this._pointers.length===1)this._panEnd.set(o.pageX,o.pageY);else{let l=this._getSecondPointerPosition(o),p=.5*(o.pageX+l.x),u=.5*(o.pageY+l.y);this._panEnd.set(p,u)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(o){let l=this._getSecondPointerPosition(o),p=o.pageX-l.x,u=o.pageY-l.y,f=Math.sqrt(p*p+u*u);this._dollyEnd.set(0,f),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let b=(o.pageX+l.x)*.5,w=(o.pageY+l.y)*.5;this._updateZoomParameters(b,w)}_handleTouchMoveDollyPan(o){this.enableZoom&&this._handleTouchMoveDolly(o),this.enablePan&&this._handleTouchMovePan(o)}_handleTouchMoveDollyRotate(o){this.enableZoom&&this._handleTouchMoveDolly(o),this.enableRotate&&this._handleTouchMoveRotate(o)}_addPointer(o){this._pointers.push(o.pointerId)}_removePointer(o){delete this._pointerPositions[o.pointerId];for(let l=0;l<this._pointers.length;l++)if(this._pointers[l]==o.pointerId){this._pointers.splice(l,1);return}}_isTrackingPointer(o){for(let l=0;l<this._pointers.length;l++)if(this._pointers[l]==o.pointerId)return!0;return!1}_trackPointer(o){let l=this._pointerPositions[o.pointerId];l===void 0&&(l=new Z,this._pointerPositions[o.pointerId]=l),l.set(o.pageX,o.pageY)}_getSecondPointerPosition(o){let l=o.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[l]}_customWheelEvent(o){let l=o.deltaMode,p={clientX:o.clientX,clientY:o.clientY,deltaY:o.deltaY};switch(l){case 1:p.deltaY*=16;break;case 2:p.deltaY*=100;break}return o.ctrlKey&&!this._controlActive&&(p.deltaY*=10),p}};function $o(h){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(h.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(h)&&(this._addPointer(h),h.pointerType==="touch"?this._onTouchStart(h):this._onMouseDown(h)))}function ti(h){this.enabled!==!1&&(h.pointerType==="touch"?this._onTouchMove(h):this._onMouseMove(h))}function ei(h){switch(this._removePointer(h),this._pointers.length){case 0:this.domElement.releasePointerCapture(h.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Ro),this.state=g.NONE;break;case 1:let o=this._pointers[0],l=this._pointerPositions[o];this._onTouchStart({pointerId:o,pageX:l.x,pageY:l.y});break}}function oi(h){let o;switch(h.button){case 0:o=this.mouseButtons.LEFT;break;case 1:o=this.mouseButtons.MIDDLE;break;case 2:o=this.mouseButtons.RIGHT;break;default:o=-1}switch(o){case xt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(h),this.state=g.DOLLY;break;case xt.ROTATE:if(h.ctrlKey||h.metaKey||h.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(h),this.state=g.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(h),this.state=g.ROTATE}break;case xt.PAN:if(h.ctrlKey||h.metaKey||h.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(h),this.state=g.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(h),this.state=g.PAN}break;default:this.state=g.NONE}this.state!==g.NONE&&this.dispatchEvent(Me)}function ii(h){switch(this.state){case g.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(h);break;case g.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(h);break;case g.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(h);break}}function si(h){this.enabled===!1||this.enableZoom===!1||this.state!==g.NONE||(h.preventDefault(),this.dispatchEvent(Me),this._handleMouseWheel(this._customWheelEvent(h)),this.dispatchEvent(Ro))}function ni(h){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(h)}function ai(h){switch(this._trackPointer(h),this._pointers.length){case 1:switch(this.touches.ONE){case Mt.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(h),this.state=g.TOUCH_ROTATE;break;case Mt.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(h),this.state=g.TOUCH_PAN;break;default:this.state=g.NONE}break;case 2:switch(this.touches.TWO){case Mt.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(h),this.state=g.TOUCH_DOLLY_PAN;break;case Mt.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(h),this.state=g.TOUCH_DOLLY_ROTATE;break;default:this.state=g.NONE}break;default:this.state=g.NONE}this.state!==g.NONE&&this.dispatchEvent(Me)}function ri(h){switch(this._trackPointer(h),this.state){case g.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(h),this.update();break;case g.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(h),this.update();break;case g.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(h),this.update();break;case g.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(h),this.update();break;default:this.state=g.NONE}}function li(h){this.enabled!==!1&&h.preventDefault()}function hi(h){h.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function ci(h){h.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function xi(h,o,l,statueRequest){let p=matchMedia("(pointer:coarse)").matches,u=matchMedia("(prefers-reduced-motion: reduce)").matches,f=new lo({antialias:!p,alpha:!1,powerPreference:"default"});f.outputColorSpace=de,f.toneMapping=Be,f.toneMappingExposure=1.3,h.prepend(f.domElement);let b=new co;b.background=new to(1513241),b.fog=new ho(1448731,.021);// Camera reconstructed from six screen-space landmarks in the owner's reference.
const wideEye=[4.1715,3.70645,13.15227],wideLook=[.31724,1.46337,-1.93738];
const tallEye=[-4.92,3.54,16.6],tallLook=[-1.26,.14,-1.75],wideFov=31.00534;
let w=new so(wideFov,1,.08,85),q=new m(...wideEye),jt=new m(...wideLook),k=new ee(w,f.domElement);k.target.copy(jt),k.enableZoom=!1,k.enablePan=!1,k.enableDamping=!0,k.dampingFactor=.085,k.minPolarAngle=1.33,k.maxPolarAngle=1.58,k.minAzimuthAngle=-.48,k.maxAzimuthAngle=.37,w.position.copy(q),k.update();let P=(t,e=.7,i=0)=>new Mo({color:t,roughness:e,metalness:i}),et=t=>new ue({color:t,toneMapped:!1}),Oo=(()=>{let t=8721;return()=>((t=Math.imul(t,1664525)+1013904223)|0)>>>0})(),y=()=>Oo()/4294967295;function ht(t,e,i){let s=document.createElement("canvas");s.width=t,s.height=e;let n=s.getContext("2d");i(n,t,e);let a=new fo(s);return a.colorSpace=de,a.anisotropy=Math.min(4,f.capabilities.getMaxAnisotropy()),a}let Te=ht(256,512,(t,e,i)=>{let s=t.createLinearGradient(0,0,e,0);["#3b251d","#634130","#38241b","#754a32","#412920"].forEach((n,a)=>s.addColorStop(a/4,n)),t.fillStyle=s,t.fillRect(0,0,e,i);for(let n=0;n<420;n++){let a=y()*e;t.beginPath(),t.moveTo(a,0),t.bezierCurveTo(a+y()*11,i/4,a-y()*13,i*.74,a+y()*4,i),t.lineWidth=.25+y()*1.8,t.strokeStyle=n%3?"rgba(26,12,10,.23)":"rgba(193,129,75,.16)",t.stroke()}}),Ht=ht(512,512,(t,e,i)=>{t.fillStyle="#35312b",t.fillRect(0,0,e,i);for(let s=0;s<9400;s++){let n=y()*e,a=y()*i;t.fillStyle=s%2?"rgba(199,180,143,.05)":"rgba(12,21,21,.09)",t.fillRect(n,a,1+y()*8,1+y()*3)}for(let s=0;s<28;s++){t.beginPath();let n=y()*e,a=y()*i;t.moveTo(n,a),t.lineTo(n+140,a+y()*130-65),t.strokeStyle="rgba(194,173,136,.05)",t.stroke()}t.strokeStyle="#1f1b1b",t.lineWidth=3,t.strokeRect(0,0,e,i)});Ht.wrapS=Ht.wrapT=Qe,Ht.repeat.set(16,18);let Lo=new So(1,1,1,3,.13),ct={box:new fe(1,1,1),cyl:new _e(1,1,1,24),sphere:new yo(1,20,12),ring:new go(1,.035,8,64)},B=P(12882537,.46);B.map=Te;let oe=P(10782313,.48);oe.map=Te;let we=P(12228753,.59);we.map=Ht;let Ao=P(3683381,.53),W=P(1382169,.44,.28),ie=P(14536109,.48),Q=P(12028500,.32,.72),S=P(8217425,.4,.55),dt=P(6908776,.33,.74),F=P(3284763,.52),se=P(1333317,.94),ne=P(2309428,.92),Ee=P(6504241,.68),Kt=P(3418662,.66),Xt=et(16308641),Pe=et(9755343),kt=et(13674350),di=et(16438402),Se=et(593165),pt=new Map;function Tt(t,e,i,s,n,a,c,d,M=0,T=0,tt=0){let C=new pe;C.position.set(i,s,n),C.scale.set(a,c,d),C.rotation.set(M,T,tt),C.updateMatrix();let E=t.clone();E.applyMatrix4(C.matrix),pt.has(e)||pt.set(e,[]),pt.get(e).push(E)}let r=(t,e,i,s,n,a,c,d=0,M=0)=>Tt(ct.box,t,e,i,s,n,a,c,0,d,M),D=(t,e,i,s,n,a,c=0,d=0)=>Tt(ct.cyl,t,e,i,s,n,a,n,c,0,d),De=(t,e,i,s,n)=>Tt(ct.sphere,t,e,i,s,n,n,n),zt=(t,e,i,s,n,a=0)=>Tt(ct.ring,t,e,i,s,n,n,n,a);function nt(t,e,i,s){let n=new m(...e).sub(new m(...t)),a=new Ft().setFromUnitVectors(new m(0,1,0),n.clone().normalize()),c=new pe;c.position.set(...t).addScaledVector(n,.5),c.scale.set(i,n.length(),i),c.quaternion.copy(a),c.updateMatrix();let d=ct.cyl.clone().applyMatrix4(c.matrix);pt.has(s)||pt.set(s,[]),pt.get(s).push(d)}function wt({x:t,y:e,z:i,w:s,h:n,title:a,sub:c="",color:d="#efce98",plate:M="#141e1f",ry:T=0}){let tt=ht(1024,256,(E,Y,V)=>{E.fillStyle=M,E.fillRect(0,0,Y,V),E.strokeStyle="#99744b",E.lineWidth=5,E.strokeRect(8,8,Y-16,V-16),E.strokeStyle="#685440",E.lineWidth=1.5,E.strokeRect(17,17,Y-34,V-34),E.textAlign="center",E.textBaseline="middle",E.fillStyle=d,E.font=(a.length>20?"700 62px":"700 97px")+" Georgia",E.fillText(a,Y/2,c?106:134,Y-68),c&&(E.font="500 24px monospace",E.fillStyle="#e3ba86",E.fillText(c,Y/2,197,Y-78))}),C=new lt(new me(s,n),new ue({map:tt,toneMapped:!1}));C.position.set(t,e,i),C.rotation.y=T,b.add(C)}let Co=new To(16770758,5470848,1.68);b.add(Co);let ve=new be(16766373,2.4);ve.position.set(-5.3,9,5),b.add(ve);let Re=new be(6801348,1.42);Re.position.set(6,4,-9),b.add(Re);function Et(t,e,i,s,n,a=7){let c=new wo(s,n,a,2);c.position.set(t,e,i),b.add(c)}Et(-2,3.8,1.6,16764821,36,9),Et(4.6,1.02,-3,16760195,19,7),Et(-5.7,2.8,-5.7,15903598,25,7),Et(5,2.3,-8,15838063,19,6),r(we,0,-.093,-1.8,15.2,.18,21.5),r(W,0,2.8,-10.65,15.2,5.6,.24),r(W,-7.59,2.8,-2.1,.24,5.6,17.4),r(W,7.59,2.8,-2.1,.24,5.6,17.4),r(F,0,5.34,-3.3,15.2,.22,14.4);for(let t=-7;t<=7;t++){let e=t*.99;r(oe,e,2.7,-10.46,.92,5.4,.15),r(S,e+.482,2.7,-10.344,.027,5.25,.04)}for(let t of[-1,1])for(let e=0;e<16;e++){let i=-10+e*1.04;r(oe,t*7.42,2.8,i,.16,5.35,.97),r(F,t*7.32,2.75,i+.48,.1,5.4,.06)}for(let t=-10;t<4;t+=2.1)r(F,0,5.16,t,15.1,.24,.18),r(S,0,5.03,t,14.9,.021,.12);for(let t of[-7.19,7.19])r(Xt,t,5.075,-3.6,.018,.02,13.4),r(S,t,.1,-3.2,.06,.22,14.3);r(S,0,.104,-10.32,14.55,.22,.07);let v=4.62,L=-2.83,Pt=3.67,ut=11.46,qt=Pt+.43,It=ut+.44,Oe=ht(512,256,(t,e,i)=>{t.fillStyle="#bba68d",t.fillRect(0,0,e,i);for(let s=0;s<1050;s++){let n=y()*e,a=y()*i;t.fillStyle=s%2?"rgba(75,55,43,.13)":"rgba(249,231,201,.24)",t.fillRect(n,a,1+y()*17,.55+y())}for(let s=0;s<18;s++){let n=y()*i;t.beginPath(),t.moveTo(0,n),t.bezierCurveTo(e*.25,n+9,e*.75,n-12,e,n+4),t.strokeStyle=s%3?"#dac0a169":"#5844393c",t.stroke()}}),St=P(14928814,.32);St.map=Oe;let Bt=P(10914935,.44);Bt.map=Oe;let Le=P(4470577,.42,.12),Ae=et(16436109),pi=et(12030562);r(Le,v,.235,L,qt-.01,.46,It-.01),r(S,v,.292,L,qt,.038,It),r(Bt,v,.391,L,qt-.09,.31,It-.12);for(let t of[-1,1]){let e=v+t*(Pt/2+.065);r(St,e,.635,L,.3,.15,It),r(Ae,e+t*.151,.557,L,.012,.014,ut+.14),r(dt,e-t*.139,.586,L,.017,.041,ut-.39)}for(let t of[-1,1]){let e=L+t*(ut/2+.07);r(St,v,.635,e,Pt-.17,.15,.3),r(Ae,v,.557,e+t*.151,Pt+.08,.014,.012),r(dt,v,.586,e-t*.133,Pt-.24,.038,.014)}let Dt=L-.64,ft=v-.96;r(Bt,ft,.559,Dt,.92,.085,6.42),r(St,ft-.29,.586,Dt,.235,.12,6.42);for(let t=0;t<6;t++)r(S,ft,.602,Dt-2.68+t*1.07,.63,.009,.017);for(let t of[Dt-2.6,Dt-.53,Dt+1.55]){for(let e of[-1,1])r(Le,ft-.36,.66,t+e*.41,.24,.14,.07),D(Q,ft+.28,.599,t+e*.27,.035,.01),D(Se,ft+.28,.605,t+e*.27,.015,.008);r(Kt,ft-.24,.685,t,.3,.17,.5)}for(let t=0;t<3;t++)r(St,v+.56,.622-t*.043,L+ut/2-.23-t*.26,1.99,.073,.29);for(let t of[v-1.42,v-1.02])for(let e=0;e<3;e++)D(e===2?Bt:St,t,.746+e*.104,L+ut/2-.008,.155,.106,Math.PI/2);let Ce=new io({uniforms:{uTime:{value:0}},vertexShader:"varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 vUV;uniform float uTime;
 float jets(vec2 p,vec2 origin,float seed){vec2 q=p-origin;float r=length(q);float ring=pow(.5+.5*cos(r*62.-uTime*4.+seed),9.);float fizz=pow(.5+.5*sin(p.x*101.+sin(p.y*86.)+uTime*3.1),9.);return exp(-r*r*5.)*(.25*ring+.15*fizz);}
 void main(){vec2 p=vUV*vec2(4.,12.);float t=uTime*.65;
 float a=sin(p.x*8.+sin(p.y*4.+t)*.85+t);float b=sin(p.y*7.-p.x*3.+t+sin(p.x*6.-t)*.7);
 float shimmer=pow(max(0.,(.5*a+.5*b)),12.)*.13;float d=min(min(vUV.x,1.-vUV.x),min(vUV.y,1.-vUV.y));
 float lamp=pow(1.-smoothstep(.0,.13,d),3.)*.25;
 float j=jets(p,vec2(1.34,2.4),.0)+jets(p,vec2(1.39,4.6),2.3)+jets(p,vec2(1.41,6.78),4.4)+jets(p,vec2(2.64,8.80),6.);
 vec3 c=mix(vec3(.026,.11,.123),vec3(.09,.31,.307),.47+.18*a*b)+vec3(.24,.56,.47)*shimmer+vec3(.50,.77,.71)*j+vec3(.26,.26,.18)*lamp;gl_FragColor=vec4(c,1.);}`}),ae=new lt(new me(Pt-.23,ut-.2),Ce);ae.rotation.x=-Math.PI/2,ae.position.set(v,.573,L),b.add(ae);let jo=ht(128,128,(t,e,i)=>{let s=t.createRadialGradient(e/2,i/2,1,e/2,i/2,e/2);s.addColorStop(0,"rgba(226,219,197,.85)"),s.addColorStop(.33,"rgba(223,219,202,.38)"),s.addColorStop(.72,"rgba(216,214,203,.10)"),s.addColorStop(1,"rgba(213,212,206,0)"),t.fillStyle=s,t.fillRect(0,0,e,i)}),ko=Array.from({length:p?5:9},(t,e)=>{let i=new uo(new po({map:jo,transparent:!0,opacity:.35,depthWrite:!1,toneMapped:!1})),s=v-.44+e%2*1.03,n=L-3.68+e%5*1.76;return b.add(i),{sprite:i,x:s,z:n,phase:e*.177}}),je=t=>{for(let{sprite:e,x:i,z:s,phase:n}of ko){let a=u?.42+n*.14:(t*24e-5+n)%1;e.position.set(i+Math.sin(n*8+a*4)*.26,.7+a*.57,s+a*.3),e.scale.set(1.3+a*.97,.31+a*.53,1),e.material.opacity=Math.sin(a*Math.PI)*.43}};je(0);for(let t=0;t<24;t++){let e=-8.55+t*.43,i=t%3===0?5.42:4.48,s=4.74-y()*.77;nt([i,5.23,e],[i,s,e],.007,S),D(kt,i,s-.075,e,.034,.15),D(Q,i,s+.028,e,.047,.045)}let K=4.62,Wt=-9.32,zo=ht(512,512,(t,e,i)=>{let s=t.createLinearGradient(0,0,e,i);s.addColorStop(0,"#1c2829"),s.addColorStop(.46,"#355149"),s.addColorStop(.79,"#101e23"),s.addColorStop(1,"#32443e"),t.fillStyle=s,t.fillRect(0,0,e,i);for(let n=0;n<51;n++){let a=n*30-400+(y()-.5)*12;t.beginPath(),t.moveTo(-20,a),t.bezierCurveTo(168,a+100,223,a+281,e+10,a+350),t.strokeStyle=n%6===0?"rgba(234,197,135,.38)":n%3===0?"rgba(128,176,153,.3)":"rgba(15,35,34,.43)",t.lineWidth=.2+y()*(n%4===0?10:2),t.stroke()}}),Nt=P(10267038,.27,.12);Nt.map=zo;let re=ht(128,64,(t,e,i)=>{let s=t.createLinearGradient(0,0,0,i);s.addColorStop(0,"#c7af86"),s.addColorStop(.32,"#d7c7ae"),s.addColorStop(.55,"#534031"),s.addColorStop(1,"#222023"),t.fillStyle=s,t.fillRect(0,0,e,i);for(let[n,a,c,d,M]of[[22,20,20,28,"#fff7e2"],[83,21,9,38,"#fed39a"],[111,15,12,23,"#f1e7d4"],[2,16,6,36,"#a5e9d8"]])t.fillStyle=M,t.fillRect(n,a,c,d)});re.mapping=We;let ke=new ao(f),ze=ke.fromEquirectangular(re).texture;ke.dispose(),re.dispose();function Qt(t,e=.27){let i=P(t,e,.94);return i.envMap=ze,i.envMapIntensity=1.2,i}let I=Qt(14985783),ot=Qt(16762969,.19),N=Qt(11566121,.37),at=Qt(14986053,.32),Io=P(6373924,.52,.45);r(Nt,K,2.52,-10.318,3.98,5.04,.12);for(let t of[-1,1]){let e=K+t*1.79;r(N,e,2.5,-10.229,.043,4.9,.052),r(Nt,e,1.95,-10.1,.25,3.87,.39);for(let i=0;i<5;i++)r(I,e-.095+i*.047,1.99,-9.897,.013,3.57,.013);r(I,e,.18,-10.06,.4,.22,.46),r(I,e,3.91,-10.06,.4,.16,.46),r(Xt,e,3.7,-9.849,.026,.29,.02)}let No=(t,e,i,s,n=36)=>{for(let a=0;a<n;a++){let c=a/n*Math.PI,d=(a+1)/n*Math.PI;nt([K+t*Math.cos(c),e+t*Math.sin(c),i],[K+t*Math.cos(d),e+t*Math.sin(d),i],.029,s)}};for(let[t,e]of[[1.5,I],[1.41,kt],[1.32,N]]){No(t,2.57,-10.218,e);for(let i of[-1,1])r(e,K+i*t,1.54,-10.218,.041,2.11,.04)}let mt=t=>K+t,vt=t=>Wt+t;r(Nt,mt(0),.223,vt(0),2.29,.43,1.44),r(ot,mt(0),.15,vt(0),2.32,.03,1.47),r(N,mt(0),.419,vt(0),2.36,.045,1.50),r(Nt,mt(0),.555,vt(0),2.02,.224,1.20),r(ot,mt(0),.678,vt(0),2.16,.043,1.34),wt({x:mt(0),y:.302,z:vt(.745),w:1.26,h:.225,title:"WICK",sub:"H.  /  THE GILDED HOUR",plate:"#292416",color:"#f8d37a"}),Et(K-.88,2.83,-8.23,16764808,18,4),Et(K+1.23,3.36,-9.02,16767903,11,4),wt({x:mt(0),y:4.54,z:-10.235,w:2.48,h:.43,title:"WICK",sub:"THE GILDED HOUR",plate:"#182721",color:"#f9dfa4"});async function Ne(){
  try {
    const url=new URL("./wick-gold-statue.glb",location.href);
    const [bytes,{GLTFLoader}]=await Promise.all([statueRequest(),import("./GLTFLoader-JN4DY6ID.js")]);
    if(!bytes||bytes.byteLength<20||bytes.byteLength>1600000)throw Error("statue unavailable");

    const cat=(await new GLTFLoader().parseAsync(bytes,new URL(".",url).href)).scene;
    cat.scale.setScalar(.81);
    cat.rotation.y=-.095;
    const bounds=new Je().setFromObject(cat), size=bounds.getSize(new m);
    if(!(size.x>1.8&&size.x<2.8&&size.y>1.5&&size.y<1.9&&size.z<1.6))throw Error("unexpected statue dimensions");
    cat.position.set(K-(bounds.min.x+bounds.max.x)/2,.6995-bounds.min.y,Wt-(bounds.min.z+bounds.max.z)/2);
    cat.traverse(object=>{if(object.isMesh)for(const material of [].concat(object.material)){if(material.isMeshStandardMaterial){material.envMap=ze;material.envMapIntensity=1.05}}});
    b.add(cat);H=true;h.dataset.statue="wick-gold";rt();
  } catch {
    h.dataset.statue="unavailable";H=true;rt();
    // The furnished club and station controls remain usable.
  }
}
for(let[t,e]of[[.98,4.87],[.66,4.65]]){zt(I,v,e,L+.45,t,Math.PI/2),zt(Xt,v,e-.034,L+.45,t-.036,Math.PI/2);for(let i=0;i<16;i++){let s=i*Math.PI/8,n=v+Math.cos(s)*t,a=L+.45+Math.sin(s)*t;nt([n,e,a],[n,e-.17-i%3*.035,a],.016,i%2?ot:kt)}}for(let t of[0,1,2]){let e=t*Math.PI*2/3;nt([v,5.24,L+.45],[v+Math.cos(e)*.95,4.88,L+.45+Math.sin(e)*.95],.008,N)}let _=-2.06,x=1.02,U=3.82,X=2.06;r(ne,_,.011,x,5.94,.027,4.1),r(S,_,.028,x+2.01,5.8,.006,.02),r(S,_,.028,x-2.01,5.8,.006,.02);for(let t of[_-U*.38,_+U*.38])for(let e of[x-X*.33,x+X*.33])r(F,t,.44,e,.38,.84,.38),r(B,t,.42,e,.28,.8,.4),r(Q,t,.118,e,.39,.11,.39);r(F,_,.85,x,U+.03,.34,X+.09),r(B,_,.88,x,U+.08,.22,X+.12),r(S,_,.781,x,U+.1,.021,X+.14),r(se,_,1.047,x,U-.18,.032,X-.18);for(let t of[-1,1]){let e=x+t*(X/2);for(let s of[-.5,.5])r(B,_+s*(U-.48)*.5,1.092,e,(U-.5)/2,.132,.2),r(se,_+s*(U-.48)*.5,1.084,e-t*.108,(U-.47)/2,.095,.07);let i=_+t*U/2;r(B,i,1.09,x,.21,.128,X-.41),r(se,i-t*.104,1.086,x,.07,.092,X-.41);for(let s=1;s<8;s++)s!==4&&r(ie,_+(s-4)/8*U,1.16,e,.022,.005,.022,0,0)}for(let t of[x-X/2,x+X/2])for(let e of[_-U/2+.12,_,_+U/2-.12])D(Q,e,1.125,t,.127,.013),D(Se,e,1.134,t,.101,.01);let Ue=[16771770,13603383,3764134,10631473,5713526,14448184,3570529,9325619,1778470].map(t=>P(t,.2,.08));De(Ue[0],_-1,1.135,x,.07);for(let t=0;t<4;t++)for(let e=0;e<=t;e++)De(Ue[(t*3+e)%8+1],_+.57+t*.122,1.135,x+(e-t/2)*.146,.068);nt([_-1.7,1.19,x+.83],[_+.45,1.19,x+.71],.018,ie),nt([_-1.7,1.19,x+.83],[_-1.02,1.19,x+.795],.021,F),r(W,_,4.19,x,3.9,.14,.82),r(S,_,4.116,x,3.92,.025,.84),r(Xt,_,4.101,x,3.72,.011,.63);for(let t of[_-1.54,_+1.54])nt([t,4.25,x],[t,5.16,x],.013,S);function Jt(t,e,i,s=Ee){let n=(c,d)=>[t+Math.cos(i)*c+Math.sin(i)*d,e-Math.sin(i)*c+Math.cos(i)*d];for(let c of[-.42,.42])for(let d of[-.38,.38]){let[M,T]=n(c,d);r(S,M,.195,T,.07,.36,.07,i)}let a=(c,d,M,T,tt,C,E)=>{let[Y,V]=n(d,T);c===s||c===Kt?Tt(Lo,c,Y,M,V,tt,C,E,0,i):r(c,Y,M,V,tt,C,E,i)};a(Kt,0,.45,0,1.12,.24,1.11),a(s,0,.61,.03,.87,.19,.91),a(s,0,.91,-.44,1.09,.62,.23);for(let c of[-.5,.5])a(s,c,.735,.02,.16,.37,.91),a(S,c,.433,.55,.09,.04,.02);for(let c=0;c<6;c++)a(Kt,-.43+c*.172,.945,-.317,.012,.43,.01)}function Ye(t,e){D(S,t,.1,e,.3,.15),D(F,t,.35,e,.107,.52),D(B,t,.633,e,.5,.092),D(Q,t,.584,e,.501,.017)}// Two separate destinations on the left wall: amber humidor behind, green counter in front.
const cigarShift=1.03; // Move the entire amber station clear of CATNIP.
const cigarRug=P(0x542a37,.94),cigarBorder=P(0x8c5843,.83);
const herbRug=P(0x163f3c,.92),herbRugBorder=P(0x4e8d75,.81),herbLight=et(0x9fe0a1),herbLeaf=P(0x40775c,.8);
const cigarLight=et(0xf1ad67),cigarSuede=P(0x70372d,.72),herbBrass=P(0x86a985,.43,.38);
r(cigarBorder,cigarShift-5.30,.015,-8.16,3.98,.024,3.0);
r(cigarRug,cigarShift-5.30,.030,-8.16,3.79,.019,2.81);
Jt(cigarShift-6.17,-7.97,.78,cigarSuede);Jt(cigarShift-4.47,-8.11,-.62,cigarSuede);Ye(cigarShift-5.30,-7.59);
D(Q,cigarShift-5.30,.691,-7.59,.18,.022);D(W,cigarShift-5.30,.708,-7.59,.138,.016);
r(ie,cigarShift-5.30,.731,-7.57,.14,.026,.057,.64);
wt({x:cigarShift-5.59,y:4.04,z:-10.342,w:3.07,h:.67,title:"CIGAR ROOM",sub:"H. / AMBER HUMIDOR",color:"#ffd3a0",plate:"#3b2220"});
r(F,cigarShift-5.52,1.75,-9.98,2.78,2.21,.61);
r(cigarRug,cigarShift-5.52,1.73,-9.66,2.66,2.13,.052);
r(Q,cigarShift-6.85,1.74,-9.60,.053,2.17,.063);r(Q,cigarShift-4.19,1.74,-9.60,.053,2.17,.063);
r(cigarLight,cigarShift-5.52,2.855,-9.63,2.69,.035,.063);
for(let shelf=0;shelf<4;shelf++){
 const sy=.86+shelf*.515;
 r(B,cigarShift-5.52,sy,-9.54,2.61,.083,.46);
 r(cigarLight,cigarShift-5.52,sy+.032,-9.306,2.55,.010,.020);
 for(let j=0;j<10;j++){
  const sx=cigarShift-6.66+j*.25;
  D(j%3===0?F:Ee,sx,sy+.091,-9.49,.044,.18,Math.PI/2);
  r(Q,sx,sy+.097,-9.405,.066,.048,.021);
 }
}
for(const ex of [cigarShift-6.88,cigarShift-4.17]){
 r(S,ex,3.07,-9.66,.25,.35,.15);r(cigarLight,ex,3.071,-9.574,.149,.245,.031);
}
Et(cigarShift-5.5,2.93,-9.02,0xffa05a,15,4.2);

const herbX=-5.85,herbZ=-5.23,herbYaw=.94;
const herbPos=(u,y,v)=>[herbX+u*Math.cos(herbYaw)+v*Math.sin(herbYaw),y,herbZ-u*Math.sin(herbYaw)+v*Math.cos(herbYaw)];
const herbBox=(mat,u,y,v,w,hh,d)=>r(mat,...herbPos(u,y,v),w,hh,d,herbYaw);
r(herbRugBorder,-5.69,.014,-5.21,2.46,.022,2.44);
r(herbRug,-5.69,.029,-5.21,2.28,.018,2.26);
herbBox(herbRug,0,.607,0,1.86,1.16,.83);
herbBox(herbBrass,0,.25,.428,1.79,.053,.041);
herbBox(herbRugBorder,0,1.196,.047,1.99,.127,1.02);
herbBox(herbLight,0,1.14,.568,1.84,.016,.027);
herbBox(herbRug,0,1.835,-.327,1.84,1.14,.16);
herbBox(herbRugBorder,0,2.50,-.22,2.10,.14,.64);
herbBox(herbLight,0,2.418,.06,1.97,.028,.045);
for(const u of [-.84,.84])herbBox(herbBrass,u,1.85,-.179,.039,1.10,.034);
const [hx,hy,hz]=herbPos(0,2.166,-.226);
wt({x:hx,y:hy,z:hz,w:1.75,h:.46,title:"CATNIP",sub:"H. / GREEN ROOM",color:"#c8edb4",plate:"#173432",ry:herbYaw});
for(let j=0;j<3;j++){
 const u=-.60+j*.43;
 D(herbBrass,...herbPos(u,1.31,-.14),.113,.13);
 D(herbRug,...herbPos(u,1.394,-.14),.12,.068);
 r(herbLight,...herbPos(u,1.347,-.016),.11,.042,.012,herbYaw);
 for(let k=0;k<5;k++)Tt(ct.sphere,herbLeaf,...herbPos(u+(k-2)*.036,1.445+Math.sin(k*1.35)*.031,-.139),.046,.10,.040,.3,herbYaw,(k-2)*.41);
}
herbBox(W,.55,1.275,.12,.43,.044,.30);
herbBox(herbBrass,.55,1.300,.12,.37,.017,.24);
D(herbRugBorder,...herbPos(.55,1.342,.1),.064,.047);
Et(...herbPos(.0,2.38,.26),0x92e4aa,11,3.6);
// Retain the original room's seeded window details after moving the greenery.
for(let preserve=0;preserve<84;preserve++)y();
// GOTCHI • coin-op arcade cabinet. Drawn with the existing room's procedural materials.
const arcadeX=-6.55,arcadeZ=-1.24,arcadeYaw=1.07;
const arcadeSin=Math.sin(arcadeYaw),arcadeCos=Math.cos(arcadeYaw);
const arcadePoint=(u,y,v)=>[arcadeX+u*arcadeCos+v*arcadeSin,y,arcadeZ-u*arcadeSin+v*arcadeCos];
const arcadeBox=(mat,u,y,v,w,hh,d,tilt=0)=>{
 const item=new pe;
 item.position.set(...arcadePoint(u,y,v));
 item.rotation.set(tilt,arcadeYaw,0,"YXZ");item.scale.set(w,hh,d);item.updateMatrix();
 const geometry=ct.box.clone().applyMatrix4(item.matrix);
 if(!pt.has(mat))pt.set(mat,[]);
 pt.get(mat).push(geometry);
};
const arcadePaint=P(0x48212c,.55),arcadeDark=P(0x1b2026,.42),arcadeTeal=P(0x377f77,.45),arcadeAmber=P(0xcfa45e,.46,.32),arcadeRed=P(0xbe4856,.33),arcadeCream=P(0xe4c889,.34);
const arcadeProfile=[[-.46,.025],[.43,.025],[.48,.24],[.48,1.08],[.65,1.18],[.65,1.34],[.39,1.42],[.25,1.96],[.41,2.09],[.43,2.36],[.29,2.48],[-.43,2.48],[-.51,2.33],[-.51,.19]];
const arcadeOutline=new ArcadeShape(arcadeProfile.map(([v,y])=>new Z(v,y)));
const arcadeBodyGeometry=new ArcadeExtrude(arcadeOutline,{depth:1.37,bevelEnabled:true,bevelThickness:.022,bevelSize:.022,bevelSegments:1,steps:1});
arcadeBodyGeometry.rotateY(-Math.PI/2);arcadeBodyGeometry.translate(.685,0,0);
const arcadeBody=new lt(arcadeBodyGeometry,arcadePaint);arcadeBody.position.set(arcadeX,0,arcadeZ);arcadeBody.rotation.y=arcadeYaw;b.add(arcadeBody);
for(const side of [-1,1]){
 const trim=arcadeProfile.map(([v,y])=>arcadePoint(side*.704,y,v));
 for(let i=0;i<trim.length;i++)nt(trim[i],trim[(i+1)%trim.length],.016,arcadeTeal);
}
arcadeBox(arcadeDark,0,.127,.352,1.34,.19,.28);
arcadeBox(arcadeDark,0,.653,.475,1.24,.87,.045);
arcadeBox(arcadeAmber,0,.61,.504,.40,.42,.065);
arcadeBox(arcadeDark,0,.61,.542,.356,.375,.018);
for(const u of [-.091,.091]){
 arcadeBox(arcadeCream,u,.688,.557,.039,.096,.025);
 arcadeBox(arcadeDark,u,.695,.572,.013,.046,.006);
 arcadeBox(arcadeRed,u,.549,.556,.046,.047,.024);
}
arcadeBox(arcadeDark,0,1.274,.515,1.28,.162,.29,-.06);
arcadeBox(arcadeTeal,0,1.337,.529,1.24,.04,.274,-.06);
arcadeBox(arcadeAmber,0,1.266,.674,1.26,.033,.026);
D(arcadeDark,...arcadePoint(-.36,1.372,.564),.098,.041);
D(arcadeAmber,...arcadePoint(-.36,1.442,.564),.025,.141);
De(arcadeRed,...arcadePoint(-.36,1.527,.564),.064);
for(const [u,v,mat] of [[.135,.535,arcadeRed],[.284,.57,arcadeCream],[.445,.59,arcadeCream]])
 D(mat,...arcadePoint(u,1.372,v),.053,.038);
for(const u of [-.065,.024])D(arcadeCream,...arcadePoint(u,1.361,.447),.024,.027);
arcadeBox(arcadeDark,0,1.724,.331,1.24,.611,.10,-.245);
arcadeBox(arcadeTeal,0,1.727,.385,1.098,.516,.026,-.245);
arcadeBox(arcadeDark,0,1.727,.402,1.059,.484,.033,-.245);
arcadeBox(arcadeDark,0,2.191,.401,1.25,.27,.12);
arcadeBox(arcadeAmber,0,2.334,.463,1.26,.021,.026);
arcadeBox(arcadeAmber,0,2.059,.463,1.26,.021,.026);
function arcadeArt(u,y,v,w,hh,face,draw,tilt=0){
 const map=ht(face===0?512:256,face===2?384:256,draw);
 const mesh=new lt(new me(w,hh),new ue({map,toneMapped:false,transparent:face===2,alphaTest:face===2?.18:0}));
 mesh.position.set(...arcadePoint(u,y,v));
 mesh.rotation.set(tilt,arcadeYaw+(face===2?-Math.PI/2:0),0,"YXZ");
 b.add(mesh);
}
arcadeArt(0,2.194,.468,1.208,.239,0,(c,w,h)=>{
 c.fillStyle="#132427";c.fillRect(0,0,w,h);
 c.fillStyle="#4a8f84";c.fillRect(0,14,w,12);c.fillRect(0,h-31,w,10);
 c.fillStyle="#db8e71";c.fillRect(0,30,w,8);c.fillRect(0,h-44,w,7);
 c.font="900 99px monospace";c.textAlign="center";c.textBaseline="middle";
 c.fillStyle="#853e53";c.fillText("GOTCHI",w/2+5,118,w-30);
 c.fillStyle="#ffdda5";c.fillText("GOTCHI",w/2,112,w-34);
 c.font="bold 23px monospace";c.fillStyle="#b6e4cc";c.fillText("H. CLUB  /  ARCADE SYSTEM",w/2,190);
});
arcadeArt(0,1.727,.423,1.013,.44,1,(c,w,h)=>{
 c.fillStyle="#0a1c17";c.fillRect(0,0,w,h);
 const halo=c.createRadialGradient(110,116,8,128,125,155);
 halo.addColorStop(0,"#294a36");halo.addColorStop(1,"#081711");
 c.fillStyle=halo;c.fillRect(0,0,w,h);
 c.strokeStyle="#789965";c.lineWidth=3;c.strokeRect(12,12,232,232);
 const pixel=["110000011","111000111","111111111","111111111","110111011","110111011","111101111","011111110","001111100"];
 c.fillStyle="#bade91";pixel.forEach((row,y)=>[...row].forEach((on,x)=>{if(on==="1")c.fillRect(88+x*9,53+y*9,9,9)}));
 c.textAlign="center";c.fillStyle="#b9e490";c.font="bold 24px monospace";c.fillText("GOTCHI",128,174);
 c.font="bold 13px monospace";c.fillStyle="#e4bb7d";c.fillText("PRESS START",128,205);
 c.fillStyle="#07150f55";for(let i=2;i<h;i+=5)c.fillRect(0,i,w,1.4);
 c.fillStyle="#ebf8dc18";c.beginPath();c.moveTo(20,25);c.lineTo(217,25);c.lineTo(29,125);c.closePath();c.fill();
},-.245);
arcadeArt(-.711,1.27,-.024,.77,1.65,2,(c,w,h)=>{
 c.fillStyle="#642c40";c.beginPath();c.moveTo(27,8);c.lineTo(232,8);c.lineTo(244,297);c.lineTo(65,369);c.lineTo(15,321);c.closePath();c.fill();
 for(const [color,off] of [["#deb478",2],["#75aaa0",28],["#db8e71",54]]){
   c.strokeStyle=color;c.lineWidth=17;c.beginPath();c.moveTo(38+off,28);c.lineTo(196+off,241);c.stroke();
 }
 c.fillStyle="#172926";c.beginPath();c.arc(132,244,76,0,Math.PI*2);c.fill();
 c.strokeStyle="#d8ae72";c.lineWidth=5;c.stroke();
 c.fillStyle="#ffe0a6";c.font="bold 55px Georgia";c.textAlign="center";c.fillText("H.",132,263);
 c.fillStyle="#e8c291";c.font="bold 17px monospace"; c.fillText("GOTCHI",132,339);
});
let R=.64,O=-10.25,z=2.38;r(Ao,R,2.42,O,5,4.83,.24),D(F,R,z,O+.19,2.03,.22,Math.PI/2),D(S,R,z,O+.31,1.95,.16,Math.PI/2),D(dt,R,z,O+.405,1.85,.13,Math.PI/2),D(W,R,z,O+.489,1.69,.13,Math.PI/2),D(dt,R,z,O+.55,1.6,.055,Math.PI/2),zt(S,R,z,O+.584,1.515),zt(dt,R,z,O+.6,1.44);for(let t=0;t<24;t++){let e=t*Math.PI/12,i=R+Math.cos(e)*1.76,s=z+Math.sin(e)*1.76;D(Q,i,s,O+.49,.063,.1,Math.PI/2)}for(let t of[R-1.56,R+1.54])for(let e of[z-.91,z+.92])r(W,t,e,O+.54,.31,.47,.21),r(dt,t,e,O+.67,.21,.32,.1);zt(Q,R,z-.38,O+.7,.37),D(dt,R,z-.38,O+.71,.13,.14,Math.PI/2);for(let t=0;t<5;t++){let e=t*Math.PI*.4;nt([R,z-.38,O+.71],[R+Math.cos(e)*.37,z-.38+Math.sin(e)*.37,O+.71],.024,Q)}let Vo=et(13345637);for(let t of[-.37,.37]){r(Vo,R,z+.2,O+.665,3.49,.12,.02,0,t);for(let e=-8;e<=8;e++)r(W,R+e*.187*Math.cos(t),z+.2+e*.187*Math.sin(t),O+.68,.039,.12,.012,0,t-.43)}
// Printed enamel and adhesive graphics occupy one plane above the sealed door.
// All marks are illustrations baked into a single canvas texture.
const vaultLabels=ht(1536,1450,(ctx,W,H)=>{
 const ink='#160f10',amber='#ffce62',paper='#f7e6bd',red='#bf4e49';
 const txt=(value,x,y,size,color=ink,weight=800)=>{
   ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle=color;ctx.fillText(value,x,y);
 };
 const rounded=(x,y,w,h,r,fill,edge,width=4)=>{
   ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();
 };
 // Wide painted plaque, inset cream edge and discrete black corner fasteners.
 rounded(336,284,864,274,13,'#281d19','#d3a76a',7);
 rounded(350,298,836,246,7,'#111812','#74533c',2);
 ctx.fillStyle=red;ctx.fillRect(351,299,834,52);
 txt('H.  SECURITY DIVISION    /    H-009',768,324,26,'#fff0d3',800);
 txt('SEALED',768,421,111,paper,900);
 txt('FOR SECURITY REASON',768,501,47,'#e7c894',850);
 for(const x of [371,1165])for(const y of [365,521]){
  ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle='#bd9361';ctx.fill();
  ctx.strokeStyle='#352920';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-3,y+3);ctx.lineTo(x+3,y-3);ctx.stroke();
 }
 function badge(x,y,angle,title,label,mark,base){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  rounded(-143,-100,286,202,9,base,'#ede2c2',7);
  rounded(-129,-88,258,176,3,base,ink,3);
  ctx.strokeStyle=ink;ctx.fillStyle=ink;
  mark();
  txt(title,0,42,29,ink,900);txt(label,0,71,14,ink,850);
  // Scuffed sticker edges: leave lettering and symbols untouched.
  ctx.fillStyle='#3d292a42';for(let i=0;i<32;i++)ctx.fillRect(-127+(i*29)%254,(i%2?-87:84),2+i%4,2);
  ctx.restore();
 }
 badge(328,803,-.15,'RADIATION','DO NOT PET THE GLOW',()=>{
  const x=0,y=-26;for(let i=0;i<3;i++){const a=i*Math.PI*2/3-.10;
   ctx.beginPath();ctx.arc(x,y,49,a,a+.93);ctx.arc(x,y,17,a+.93,a,true);ctx.closePath();ctx.fill();
  }
  ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
 },amber);
 badge(1198,815,.13,'CHEMICAL','NOT FOR THE WATER BOWL',()=>{
  ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-78);ctx.lineTo(52,-27);ctx.lineTo(0,24);ctx.lineTo(-52,-27);ctx.closePath();ctx.stroke();
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-26,-55);ctx.lineTo(24,-45);ctx.moveTo(-20,-53);ctx.lineTo(-26,-41);ctx.moveTo(19,-45);ctx.lineTo(13,-35);ctx.stroke();
  for(const [a,b] of [[-25,-32],[8,-27]]){ctx.beginPath();ctx.moveTo(a,b-4);ctx.lineTo(a-4,b+5);ctx.lineTo(a+4,b+5);ctx.fill();}
  ctx.fillRect(-26,-14,48,5);ctx.fillRect(-13,-3,40,4);
 },'#f18c75');
 ctx.save();ctx.translate(990,1108);ctx.rotate(-.16);
 rounded(-143,-42,286,84,6,'#d7e49d','#27392b',5);
 txt('PAW PRINTS ONLY',0,-11,25,'#243023',900);txt('ALL NINE LIVES AT RISK',0,16,15,'#243023',800);
 ctx.restore();
});
const vaultLabelMesh=new lt(new me(3.84,3.625),new ue({map:vaultLabels,transparent:true,alphaTest:.16,toneMapped:false}));
vaultLabelMesh.position.set(R,z,O+.756);
b.add(vaultLabelMesh);

for(let t=0;t<5;t++){let e=-8.93+t*2.15;r(W,7.3,2.66,e,.105,3.42,1.95),r(et(1585970),7.238,2.66,e,.026,3.13,1.7),r(S,7.207,2.63,e,.032,.039,1.72),r(S,7.209,2.68,e,.043,3.14,.033);for(let i=0;i<9;i++){let s=e+y()*1.42-.71,n=.16+y()*.7;r(W,7.213,1.12+n*.5,s,.013,n,.11+y()*.11),i%2&&r(kt,7.197,1.15+n*.69,s,.005,.026,.032)}}for(let t of[-5.62,-3.6])r(F,7.02,.16,t,.66,.28,1.58),r(ie,7.02,.37,t,.64,.18,1.44),r(B,7.02,.435,t-.48,.65,.16,.42);for(let[t,e]of pt){let i=e.some(a=>!a.index),s=i?e.map(a=>a.index?a.toNonIndexed():a):e,n=ge(s,!1);i&&s.forEach(a=>a.dispose()),b.add(new lt(n,t));for(let a of e)a.dispose()}let Zo={billiards:[_,1.38,x],water:[v,.64,L+2.2],cigar:[cigarShift-5.54,3.54,-9.43],catnip:herbPos(.62,2.63,.43),gotchi:arcadePoint(0,2.61,.39),vault:[R,3.71,O+.78]},Go=[...o.querySelectorAll("[data-room-station]")].map(t=>[t,new m(...Zo[t.dataset.roomStation])]),Ot=new m,neon=h.querySelector("#gotchi-neon"),neonPoint=new m(...arcadePoint(0,3.55,.22)),Fo=[["billiards",_,.7,x,4.04,1.3,2.38],["water",v,.36,L,qt,.72,It],["cigar",cigarShift-5.45,1.43,-8.31,3.60,2.75,2.68],["catnip",herbX,1.25,herbZ,2.1,2.53,1.0,herbYaw],["gotchi",arcadeX,1.24,arcadeZ,1.43,2.49,1.22,arcadeYaw],["vault",R,z,O+.38,3.75,3.88,.55]].map(([t,e,i,s,n,a,c,yaw=0])=>{let d=new lt(new fe(n,a,c));return d.position.set(e,i,s),d.rotation.y=yaw,d.updateMatrixWorld(!0),d.userData.station=t,d}),Ve=new Eo,Ze=new Z,_t,Yt=0,bt=new Map,yt=f.domElement,Ge=.78,Fe=1.72,st=1,Ho=()=>{h.dataset.zoom=st.toFixed(3),h.dispatchEvent(new CustomEvent("club:zoom",{detail:{zoom:st,min:Ge,max:Fe}}))};function Vt(t){if(!Number.isFinite(t))return;let e=Gt.clamp(t,Ge,Fe);e!==st&&(st=e,Ho(),H=!0,rt())}let le=()=>{if(bt.size!==2)return 0;let[t,e]=bt.values();return Math.hypot(t[0]-e[0],t[1]-e[1])};yt.addEventListener("wheel",t=>{if(Ct||!gt||t.ctrlKey||t.metaKey||!t.deltaY)return;t.preventDefault();let e=t.deltaY*(t.deltaMode===1?16:t.deltaMode===2?Lt:1);Vt(st*Math.exp(-Gt.clamp(e,-190,190)*.0021))},{passive:!1}),yt.addEventListener("pointerdown",t=>{if(t.pointerType==="touch"&&(bt.set(t.pointerId,[t.clientX,t.clientY]),Yt=le(),bt.size>1)){_t=null;return}t.isPrimary&&t.button===0&&(_t=[t.clientX,t.clientY])}),yt.addEventListener("pointermove",t=>{if(!bt.has(t.pointerId))return;bt.set(t.pointerId,[t.clientX,t.clientY]);let e=le();Yt>8&&e>8&&!Ct&&gt&&Vt(st*e/Yt),Yt=e});function he(t){bt.delete(t.pointerId),Yt=le()}yt.addEventListener("pointercancel",t=>{he(t),_t=null}),yt.addEventListener("lostpointercapture",he),yt.addEventListener("pointerup",t=>{if(he(t),!_t||!t.isPrimary||Ct||!gt)return;let e=Math.hypot(t.clientX-_t[0],t.clientY-_t[1]);if(_t=null,e>7)return;let i=yt.getBoundingClientRect();Ze.set((t.clientX-i.left)/i.width*2-1,-((t.clientY-i.top)/i.height)*2+1),Ve.setFromCamera(Ze,w);let s=Ve.intersectObjects(Fo,!1)[0]?.object.userData.station;if(s==="gotchi"){document.querySelector('[data-room-station="gotchi"]').click();return}s&&l(s,document.querySelector('button[data-station="'+s+'"]'))});let vaultView=null;let Zt=1,Lt=1,H=!0,He=0,$t=null,At=null,Ct=!1,gt=!0,Ke=!1;function rt(){At===null&&gt&&!Ct&&!document.hidden&&(At=requestAnimationFrame(Ko))}function ce(){At!==null&&(cancelAnimationFrame(At),At=null)}function Xe(){Zt=Math.max(1,h.clientWidth),Lt=Math.max(1,h.clientHeight);let t=Zt/Lt,portrait=t<.78,e=new m(...(portrait?tallEye:wideEye));
 const touchOrbit=p||matchMedia("(any-pointer:coarse)").matches&&Math.min(Zt,Lt)<768;
 k.clubWallClearance=touchOrbit?6.90:0;
 k.rotateSpeed=touchOrbit?.64:1;
 e.distanceToSquared(q)>.1&&(q=e,jt.set(...(portrait?tallLook:wideLook)),(!vaultView&&(k.target.copy(jt),w.position.copy(q),k.update()))),w.aspect=t,w.fov=portrait?Math.max(68,Math.min(81,74+(0.47-t)*35)):Math.atan(Math.tan(wideFov*Math.PI/360)*Math.max(1,2.08/t))*360/Math.PI,w.updateProjectionMatrix(),f.setPixelRatio(Math.min(devicePixelRatio,p?1.12:1.55,Math.sqrt((p?125e4:285e4)/(Zt*Lt)))),f.setSize(Zt,Lt,!1);
 if(vaultView&&(h.dataset.view==="vault"||$t?.view==="vault")){
  const {eye,focus}=vaultPose();
  if($t?.view==="vault"){$t.end=eye;$t.b=focus;}
  else{k.target.copy(focus);w.position.copy(eye);k.update();f.render(b,w);}
 }
 H=true;rt()
}new ResizeObserver(Xe).observe(h),Xe();// Allow a short grace period for Wick. Never make entry depend on the GLB.
let revealTimer,graceExpired=false;
function presentClub(){
 if(Ke&&h.classList.contains("rendered"))return;
 if(!Ke && h.dataset.statue==="loading" && !graceExpired){
  if(revealTimer===undefined)revealTimer=setTimeout(()=>{graceExpired=true;H=true;rt()},420);
  return;
 }
 h.classList.add("rendered");
 if(Ke)return;
 clearTimeout(revealTimer);
 Ke=true;
 h.dataset.gotchiCabinet="left-arcade";
 h.dataset.smokingAreas="amber-and-green";
 h.dispatchEvent(new Event("club:rendered"));
 requestAnimationFrame(()=>window.parent.postMessage("hisswire:club-ready",location.origin));
}
function Ko(t){
 if(At=null,!gt||Ct||document.hidden)return;
 // Redraw on GLB completion or timeout instead of animating behind an opaque still.
 if(!Ke&&revealTimer!==undefined&&!graceExpired&&!H)return;
 rt();
 let settled;
 if($t){
  const shot=$t, n=u?1:Math.min(1,(t-shot.t)/shot.ms);
  const a=shot.view==="vault"?n*n*n*(n*(6*n-15)+10):1-(1-n)**3;
  w.position.lerpVectors(shot.start,shot.end,a);
  k.target.lerpVectors(shot.a,shot.b,a);H=true;
  if(shot.view==="vault"&&!u){
    const arc=Math.sin(Math.PI*a);
    w.position.x+=arc*(Zt/Lt<.78?.16:.42);
    w.position.y+=arc*.16;
    k.target.y+=arc*.11;
  }
  if(n===1){$t=null;k.enabled=shot.view!=="vault";h.dataset.view=shot.view;settled=shot.onDone;}
 }
 let e=st-w.zoom;e!==0&&(w.zoom=u||Math.abs(e)<.002?st:w.zoom+e*.2,w.updateProjectionMatrix(),H=!0);let i=k.update();if(!(t-He<(p?32:15)&&!H)&&!(u&&!i&&!H)){if(He=t,u||(Ce.uniforms.uTime.value=t*.001,je(t)),f.render(b,w),H||i)for(let[s,n]of Go){Ot.copy(n).project(w);let a=Math.abs(Ot.x)<.94&&Math.abs(Ot.y)<.79&&Ot.z<1;s.hidden=!a,a&&(s.style.left=((Ot.x*.5+.5)*100).toFixed(2)+"%",s.style.top=((-.5*Ot.y+.5)*100).toFixed(2)+"%")}if(neon&&(H||i)){neonPoint.y=Zt/Lt<.78?4.7:3.55;Ot.copy(neonPoint).project(w);neon.hidden=Ot.z>1||Math.abs(Ot.x)>.93||Math.abs(Ot.y)>.82;if(!neon.hidden){neon.style.left="clamp(72px,"+((Ot.x*.5+.5)*100).toFixed(2)+"%,calc(100% - 72px))";neon.style.top=((-Ot.y*.5+.5)*100).toFixed(2)+"%"}}H=!1;presentClub();}
 if(settled)settled();
}document.addEventListener("visibilitychange",()=>{if(document.hidden){ce();return}H=!0,rt()}),f.domElement.addEventListener("webglcontextlost",t=>{t.preventDefault(),gt=!1,ce(),h.classList.remove("rendered")}),f.domElement.addEventListener("webglcontextrestored",()=>{gt=!0,H=!0,rt()});function qe(end,focus,kind,onDone){
 const view=kind==="vault"?"vault":kind?"statue":"club";
 const start=w.position.clone();
 k.enabled=false;k.enableDamping=false;k.update();
 w.position.copy(start);k.enableDamping=true;
 k.minPolarAngle=view==="club"?1.24:1.13;
 k.maxPolarAngle=view==="club"?1.62:1.62;
 if(view==="club"){k.minPolarAngle=1.33;k.maxPolarAngle=1.58}
 $t={t:performance.now(),start,a:k.target.clone(),end,b:focus,view,ms:view==="vault"?1480:480,onDone};
 H=true;rt();
}
function vaultPose(){
 const portrait=Zt/Lt<.78, widescreen=Zt/Lt>=1.13;
 const focus=new m(R+(widescreen?.67:0),portrait?1.32:1.9,O+.51);
 const eye=focus.clone().add(new m(0,portrait?.65:.59,portrait?7.2:8.0));
 return {focus,eye};
}
if(statueRequest){h.dataset.statue="loading";void Ne();}return{pause(t){if(Ct===t)return;Ct=t,h.toggleAttribute("data-room-paused",t),H=!0,t?ce():rt()},focusVault(onDone){
 const snapshot={position:w.position.clone(),focus:k.target.clone(),zoom:st};
 vaultView=snapshot;Vt(1);
 const {eye,focus}=vaultPose();qe(eye,focus,"vault",onDone);
},
settleVault(){
 if(!gt||!vaultView)return false;
 const {eye,focus}=vaultPose();
 $t=null;k.target.copy(focus);w.position.copy(eye);w.zoom=st;
 k.update();w.updateProjectionMatrix();h.dataset.view='vault';f.render(b,w);
 return true;
},
leaveVault(onDone){
 const snapshot=vaultView;vaultView=null;
 if(!snapshot){onDone?.();return;}
 Vt(snapshot.zoom);qe(snapshot.position,snapshot.focus,false,onDone);
},
vaultAvailable(){return gt&&Ke},
vaultHandleRect(){
 if(!vaultView||h.dataset.view!=='vault')return null;
 const rect=h.getBoundingClientRect();
 w.updateMatrixWorld(true);
 const part=new m(R,z-.38,O+.763).project(w);
 const edge=new m(R+.375,z-.38,O+.763).project(w);
 if(part.z>1||part.z<-1)return null;
 return {x:rect.left+(part.x+1)*rect.width/2,y:rect.top+(1-part.y)*rect.height/2,size:Math.abs(edge.x-part.x)*rect.width};
},
zoomBy(t){Vt(st*t)},center(){Vt(1),qe(q.clone(),jt.clone(),!1)},inspect(){Vt(1);let t=new m(K,1.63,Wt);qe(t.clone().add(new m(-.84,.77,Zt/Lt<.8?5.8:5.25)),t,!0)}}}export{xi as renderLounge};
