import React, { useEffect, useRef, useState } from 'react'
import { assets, blogCategories } from '../../assets/assets'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import { parse } from 'marked'

const AddBlog = () => {

  const { axios } = useAppContext()

  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  const editorRef = useRef(null)
  const quillRef = useRef(null)

  const [image, setImage] = useState(null)
  const [title, setTitle] = useState('')
  const [subTitle, setSubTitle] = useState('')
  const [category, setCategory] = useState('Startup')
  const [isPublished, setIsPublished] = useState(false)

  // ✅ Initialize Quill safely
  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: 'Write your blog content here...'
      })
    }
  }, [])

  // ✅ Generate AI content
  const generateContent = async () => {
    if (!title) return toast.error('Please enter a title')

    try {
      setLoading(true)

      const { data } = await axios.post('/api/blog/generate', {
        prompt: title
      })

      if (data.success && quillRef.current) {
        quillRef.current.root.innerHTML = parse(data.content)
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // ✅ Submit blog
  const onSubmitHandler = async (e) => {
    e.preventDefault()

    if (!quillRef.current) return

    try {
      setIsAdding(true)

      const blog = {
        title,
        subTitle,
        description: quillRef.current.root.innerHTML,
        category,
        isPublished
      }

      const formData = new FormData()
      formData.append('blog', JSON.stringify(blog))
      if (image) formData.append('image', image)

      const { data } = await axios.post('/api/blog/add', formData)

      if (data.success) {
        toast.success(data.message)

        // Reset form
        setImage(null)
        setTitle('')
        setSubTitle('')
        setCategory('Startup')
        setIsPublished(false)

        quillRef.current.root.innerHTML = ''

      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <form 
      onSubmit={onSubmitHandler} 
      className='flex-1 bg-blue-50/50 text-gray-600 h-full overflow-scroll'
    >
      <div className='bg-white w-full max-w-3xl p-4 md:p-10 sm:m-10 shadow rounded'>

        <p>Upload thumbnail</p>
        <label htmlFor="image">
          <img
            src={!image ? assets.upload_area : URL.createObjectURL(image)}
            alt=""
            className='mt-2 h-16 rounded cursor-pointer'
          />
          <input
            type="file"
            id='image'
            hidden
            required
            onChange={(e) => setImage(e.target.files[0])}
          />
        </label>

        <p className='mt-4'>Blog title</p>
        <input
          type="text"
          placeholder='Type here'
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className='w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded'
        />

        <p className='mt-4'>Sub title</p>
        <input
          type="text"
          placeholder='Type here'
          required
          value={subTitle}
          onChange={(e) => setSubTitle(e.target.value)}
          className='w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded'
        />

        <p className='mt-4'>Blog Description</p>
        <div className='max-w-lg h-72 relative'>
          <div ref={editorRef}></div>

          {loading && (
            <div className='absolute inset-0 flex items-center justify-center bg-black/10'>
              <div className='w-8 h-8 rounded-full border-2 border-t-white animate-spin'></div>
            </div>
          )}

          <button
            type='button'
            disabled={loading}
            onClick={generateContent}
            className='absolute bottom-2 right-2 text-xs text-white bg-black/70 px-4 py-1.5 rounded'
          >
            Generate with AI
          </button>
        </div>

        <p className='mt-4'>Blog category</p>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className='mt-2 px-3 py-2 border border-gray-300 rounded'
        >
          {blogCategories.map((item, index) => (
            <option key={index} value={item}>{item}</option>
          ))}
        </select>

        <div className='flex gap-2 mt-4'>
          <p>Publish Now</p>
          <input
            type='checkbox'
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className='scale-125 cursor-pointer'
          />
        </div>

        <button
          type='submit'
          disabled={isAdding}
          className='mt-8 w-40 h-10 bg-primary text-white rounded text-sm'
        >
          {isAdding ? 'Adding...' : 'Add Blog'}
        </button>

      </div>
    </form>
  )
}

export default AddBlog
