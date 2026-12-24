"use client";

export default function JumpButton({ target, children }) {
  return <button type="button" className="pill" onClick={() => document.getElementById(target).scrollIntoView()}>{children}</button>;
}
