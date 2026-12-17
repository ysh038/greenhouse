// expect: no-restricted-imports
import { useEffect } from 'react'

export function TitleSetter({ title }: { title: string }) {
    useEffect(() => {
        document.title = title
    }, [title])
    return null
}
