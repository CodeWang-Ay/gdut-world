import {albums} from './profile.js'

// Both the university-town settings and atlas panel use the same counts.
// Numbering is local to one campus. Duplicate landmark names are independent.
export function renderAlbums(container, profile, current) {
  container.replaceChildren()
  for (const {id,key,name,ids} of albums) {
    const row = document.createElement('span')
    row.dataset.campus = id
    if (id === current) row.setAttribute('aria-current','location')
    const value = document.createElement('strong')
    value.textContent = profile[key].length + ' / ' + ids.length
    row.append(name + ' ',value)
    container.append(row)
  }
}
