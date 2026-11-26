import { Component, createRef, type ReactNode } from "react";
import type { Location, NavigationType } from "react-router-dom";
import { destinationOrder } from "../data/sections";

type Props = {
  children: ReactNode;
  location: Location;
  navigationType: NavigationType;
  historyIndex: number | undefined;
};
type Snapshot = { scroll: number; outgoing?: DocumentFragment } | null;
const motionQuery = "(prefers-reduced-motion: reduce)";

function direction(previous: Props, next: Props) {
  if (
    next.navigationType === "POP" &&
    next.historyIndex !== undefined &&
    previous.historyIndex !== undefined &&
    next.historyIndex !== previous.historyIndex
  ) {
    return next.historyIndex < previous.historyIndex ? -1 : 1;
  }

  const from = destinationOrder.indexOf(previous.location.pathname.replace(/\/+$/, "") || "/");
  const to = destinationOrder.indexOf(next.location.pathname.replace(/\/+$/, "") || "/");
  return to < from ? -1 : 1;
}

function snapshotContent(pane: HTMLDivElement) {
  const fragment = document.createDocumentFragment();
  for (const child of pane.childNodes) fragment.append(child.cloneNode(true));
  for (const node of fragment.querySelectorAll("[id]")) node.removeAttribute("id");
  const fields = pane.querySelectorAll("input, select, textarea");
  fragment.querySelectorAll("input, select, textarea").forEach((copy, index) => {
    (copy as HTMLInputElement).value = (fields[index] as HTMLInputElement).value;
  });
  return fragment;
}

export class PageStage extends Component<Props> {
  private current = createRef<HTMLDivElement>();
  private outgoing = createRef<HTMLDivElement>();
  private scrollByKey = new Map<string, number>();
  private motion?: MediaQueryList;
  private animations: Animation[] = [];

  componentDidMount() {
    this.motion = window.matchMedia(motionQuery);
    this.motion.addEventListener("change", this.onMotionChange);
  }

  componentWillUnmount() {
    this.motion?.removeEventListener("change", this.onMotionChange);
    this.clearSlide();
  }

  private onMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) this.clearSlide();
  };

  private clearSlide() {
    for (const animation of this.animations) animation.cancel();
    this.animations = [];
    const layer = this.outgoing.current;
    if (layer) {
      layer.hidden = true;
      layer.replaceChildren();
    }
  }

  getSnapshotBeforeUpdate(previous: Props): Snapshot {
    const pane = this.current.current;
    if (!pane || previous.location.key === this.props.location.key) return null;
    const scroll = pane.scrollTop;
    const routeChanged = previous.location.pathname !== this.props.location.pathname;
    // Capture the old markup before React commits. The outgoing pane never runs a second live route.
    return { scroll, outgoing: routeChanged && !this.motion?.matches ? snapshotContent(pane) : undefined };
  }

  componentDidUpdate(previous: Props, _state: unknown, snapshot: Snapshot) {
    const { location, navigationType } = this.props;
    const current = this.current.current;
    const outgoing = this.outgoing.current;
    if (!snapshot || !current || !outgoing) return;

    this.scrollByKey.set(previous.location.key, snapshot.scroll);
    if (previous.location.pathname === location.pathname) {
      if (navigationType === "POP") {
        current.scrollTop = this.scrollByKey.get(location.key) ?? snapshot.scroll;
      }
      return;
    }

    this.clearSlide();
    current.scrollTop =
      (navigationType === "POP" ? this.scrollByKey.get(location.key) : undefined) ??
      0;
    if (!snapshot.outgoing || !current.animate) return;

    outgoing.replaceChildren(snapshot.outgoing);
    outgoing.hidden = false;
    outgoing.scrollTop = snapshot.scroll;
    const offset = direction(previous, this.props) * 100;
    const timing = { duration: 400, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "both" } as const;
    const enter = current.animate([{ transform: `translateX(${offset}%)` }, { transform: "translateX(0)" }], timing);
    const exit = outgoing.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-offset}%)` }], timing);
    this.animations = [enter, exit];
    enter.onfinish = () => {
      if (this.animations[0] === enter) this.clearSlide();
    };
  }

  render() {
    return (
      <div className="page-stage">
        <div className="page-pane page-outgoing" ref={this.outgoing} aria-hidden="true" inert hidden />
        <div className="page-pane page-current" key={this.props.location.pathname} ref={this.current}>
          {this.props.children}
        </div>
      </div>
    );
  }
}
