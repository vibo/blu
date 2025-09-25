function Test() {
  return (
    <blu-column>
      <blu-column-drop onDrop={}>
        <blu-column-drag onDrag={}>
          <blu-column-content>Name</blu-column-content>
        </blu-column-drag>

        <blu-column-resize onResize={}></blu-column-resize>
      </blu-column-drop>
    </blu-column>
  );
}

function Test2() {
  /*
    Scope:
    <blu-column />
    <blu-column-content />
    <blu-column-drag />
    <blu-column-drop />
    <blu-column-resize />
    
    Maybe:
    <blu-popover />

    Maintained CSS variables
    --drag-x          -> Dragging x-coordinate
    --resize-width    -> Resizing width

    Maintained data-attributes
    [data-drag]           -> Dragging enabled
    [data-drag-active]    -> Dragging
    [data-drag-over]      -> Dropzone
    [data-resize]         -> Resizing enabled
    [data-resize-active]  -> Resizing
  */

  return (
    <blu-column>
      <blu-column-drop>
        <blu-column-drag>
          <blu-column-content>Column</blu-column-content>
        </blu-column-drag>

        <blu-column-resize></blu-column-resize>
      </blu-column-drop>
    </blu-column>
  );
}

function Test3() {
  return (
    <blu-column onDrag={} onDrop={} onResize={}>
      <blu-column-drop>
        <blu-column-drag>
          <blu-column-content>Name</blu-column-content>
        </blu-column-drag>

        <blu-column-resize></blu-column-resize>
      </blu-column-drop>
    </blu-column>
  );
}
