export const masks = {
    cnpj: (value: string) => {
        return value
            .replace(/\D/g, '')
            .replace(/^(\d{2})(\d)/, '$1.$2')
            .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
            .replace(/\.(\d{3})(\d)/, '.$1/$2')
            .replace(/(\d{4})(\d)/, '$1-$2')
            .substring(0, 18)
    },
    cep: (value: string) => {
        return value
            .replace(/\D/g, '')
            .replace(/^(\d{5})(\d)/, '$1-$2')
            .substring(0, 9)
    },
    numbersOnly: (value: string) => value.replace(/\D/g, ''),
    slug: (value: string) => {
        if (!value) return ''

        return value
            .toLowerCase() // 1. Transforma tudo em minúsculo
            .normalize('NFD') // 2. Separa as letras dos acentos (ex: 'é' vira 'e' + '´')
            .replace(/[\u0300-\u036f]/g, '') // 3. Remove os acentos isolados
            .replace(/\b(ltda|s\/?a\/?|me|epp|eireli|mei)\b/g, '') // 4. Remove termos jurídicos comuns
            .replace(/[^\w\s-]/g, '') // 5. Remove tudo que não for letra, número, espaço ou hífen
            .replace(/\s+/g, '-') // 6. Troca os espaços por hífen
            .replace(/-+/g, '-') // 7. Previne hifens duplicados (ex: "minha---empresa")
            .replace(/^-+|-+$/g, '') // 8. Remove hifens que tenham ficado no começo ou no fim da string
    },
}
