import {Control, FabricObject, Textbox, controlsUtils, type Canvas} from 'fabric';


type ResizableTextbox = Textbox & { textboxHeight?: number };
if (!FabricObject.customProperties.includes('textboxHeight')) FabricObject.customProperties.push('textboxHeight');
const originalTextDimensions = Textbox.prototype.initDimensions;
Textbox.prototype.initDimensions = function () {
  originalTextDimensions.call(this);
  const box = this as ResizableTextbox;
  if (box.textboxHeight) box.height = Math.max(box.height, box.textboxHeight);
};
const originalTextboxControls = Textbox.createControls;
Textbox.createControls = function () {
  const result = originalTextboxControls.call(this);
  const resizeHeight = controlsUtils.wrapWithFixedAnchor((_event, transform, x, y) => {
    const box = transform.target as ResizableTextbox;
    const point = controlsUtils.getLocalPoint(transform, transform.originX, transform.originY, x, y);
    const height = Math.max(box.calcTextHeight(), Math.abs(point.y / box.scaleY));
    if (Math.abs(height - box.height) < .01) return false;
    box.textboxHeight = height;
    box.set('height', height);
    box.setCoords();
    return true;
  });
  for (const [key, y] of [['mt', -.5], ['mb', .5]] as const) {
    result.controls[key] = new Control({x: 0, y, sizeX: 20, sizeY: 5, touchSizeX: 24, touchSizeY: 24, cursorStyle: 'ns-resize', actionName: 'resizing', actionHandler: resizeHeight, render: FabricObject.createControls().controls[key].render});
  }
  return result;
};

const corner = new Image();
const rotate = new Image();
corner.src = '/assets/works/uvpinter/components/assets/4ec71.svg';
rotate.src = '/assets/works/uvpinter/components/assets/7c976.svg';

// Keep Fabric's scaling/rotation handlers and replace only control geometry and paint.
const createDefaultControls = FabricObject.createControls;
FabricObject.createControls = function () {
  const {controls} = createDefaultControls.call(this);
  for (const [key, control] of Object.entries(controls)) {
    const vertical = key === 'ml' || key === 'mr';
    const horizontal = key === 'mt' || key === 'mb';
    const rotation = key === 'mtr';
    const width = rotation ? 24 : vertical ? 5 : horizontal ? 20 : 10;
    const height = rotation ? 24 : vertical ? 20 : horizontal ? 5 : 10;
    control.sizeX = width;
    control.sizeY = height;
    control.touchSizeX = Math.max(24, width);
    control.touchSizeY = Math.max(24, height);
    if (rotation) {
      control.y = 0.5;
      control.offsetY = 22;
      control.withConnection = false;
    }
    control.render = (ctx, left, top, _style, object) => {
      ctx.save();
      ctx.translate(left, top);
      ctx.rotate(object.getTotalAngle() * Math.PI / 180);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = rotation ? '#f5f6f8' : '#00aeff';
      ctx.lineWidth = 1;
      if (!rotation && !vertical && !horizontal && corner.complete && corner.naturalWidth) {
        ctx.drawImage(corner, -5.5, -5.5, 11, 11);
      } else {
        ctx.beginPath();
        ctx.roundRect(-width / 2, -height / 2, width, height, rotation ? 12 : 43);
        ctx.fill();
        ctx.stroke();
        if (rotation && rotate.complete && rotate.naturalWidth) {
          ctx.drawImage(rotate, -8, -8, 16, 16);
        }
      }
      ctx.restore();
    };
  }
  return {controls};
};

export function configureSelection(canvas: Canvas) {
  const style = {
    cornerColor: '#ffffff', cornerStrokeColor: '#00aeff',
    borderColor: '#00aeff', transparentCorners: false,
    cornerSize: 10, borderScaleFactor: 1, borderOpacityWhenMoving: 1,
  };
  Object.assign(FabricObject.ownDefaults, style);
  // Old saved projects may contain Fabric's previous selection appearance.
  canvas.on('object:added', ({target}) => target.set(style));
  const render = () => canvas.requestRenderAll();
  corner.addEventListener('load', render);
  rotate.addEventListener('load', render);
  return () => {
    corner.removeEventListener('load', render);
    rotate.removeEventListener('load', render);
  };
}
