export default function PageLink({ href, navigate, children }) {
  function handleClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    navigate(href)
  }

  return <a href={href} onClick={handleClick}>{children}</a>
}
