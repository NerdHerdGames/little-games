import type { ActionState, TraceAction } from './ActionState';

/** Capture on the stable host so replacing the artwork during a stroke is safe. */
export class ActivitySurface {
  private readonly listeners = new AbortController();
  private pointer?: number;
  private bounds?: DOMRect;
  private x = 0;
  private y = 0;

  constructor(private root: HTMLElement, private state: ActionState) {
    const options = {signal:this.listeners.signal};
    root.addEventListener('pointerdown', this.down, options);
    root.addEventListener('pointermove', this.move, options);
    root.addEventListener('pointerup', this.up, options);
    root.addEventListener('lostpointercapture', this.cancel, options);
    root.addEventListener('pointercancel', this.cancel, options);
    window.addEventListener('blur', this.cancel, options);
    document.addEventListener('visibilitychange',this.cancel,options);
    state.clearTraces();
  }

  private down = (event:PointerEvent):void => {
    const target = event.target as Element;
    const surface = target.closest('[data-surface]');
    if (!surface || target.closest('button') || this.pointer !== undefined || event.button!==0) return;
    event.preventDefault();
    this.bounds=surface.getBoundingClientRect();
    this.pointer=event.pointerId;
    this.root.setPointerCapture(event.pointerId);
    this.send(event,'start');
  };
  private move = (event:PointerEvent):void => {
    if(this.pointer===event.pointerId) this.send(event,'move');
  };
  private up = (event:PointerEvent):void => {
    if(this.pointer!==event.pointerId) return;
    this.send(event,'end');
    this.release();
  };
  private send(event:PointerEvent, phase:TraceAction['phase']):void {
    const b=this.bounds;
    if(!b||!b.width||!b.height) return;
    this.x=Math.max(0,Math.min(1,(event.clientX-b.left)/b.width));
    this.y=Math.max(0,Math.min(1,(event.clientY-b.top)/b.height));
    this.state.requestTrace({phase,x:this.x,y:this.y});
  }
  private release():void {
    const id=this.pointer;
    delete this.pointer;
    if(id!==undefined&&this.root.hasPointerCapture(id)) this.root.releasePointerCapture(id);
  }
  private cancel = ():void => {
    if(this.pointer!==undefined)this.state.requestTrace({phase:'cancel',x:this.x,y:this.y});
    this.release();
  };
  reset():void {this.release();this.state.clearTraces();}
  destroy():void {this.listeners.abort();this.reset();}
}
