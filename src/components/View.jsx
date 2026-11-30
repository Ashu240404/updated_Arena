/** A full-page section. `bright` pages (Profile, About, Rankings) also get the sparkle layer. */
export default function View({ id, bright = false, className = '', style, children }) {
  return (
    <section className={'view' + (bright ? ' bright' : '') + (className ? ' ' + className : '')} id={id} style={{ display: 'grid', ...style }}>
      {bright && <div className="spk" aria-hidden="true" />}
      {children}
    </section>
  )
}
