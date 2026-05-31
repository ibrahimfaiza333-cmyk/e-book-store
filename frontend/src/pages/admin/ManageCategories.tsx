import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getCategories, createCategory } from "../../api/categories.api"

interface Category {
  _id: string
  name: string
  description?: string
}

const ManageCategories = () => {
  const queryClient = useQueryClient()

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)

  // 🔹 Fetch Categories
  const { data, isLoading, isError } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: getCategories,
  })

  // 🔹 Create Category
  const handleCreate = async () => {
    try {
      if (!name.trim()) {
        alert("Category name required")
        return
      }

      setLoading(true)

      await createCategory({
        name,
        description,
      })

      // refresh list
      queryClient.invalidateQueries({ queryKey: ["categories"] })

      setName("")
      setDescription("")

      alert("Category created successfully!")
    } catch (error) {
      console.error("Create category error:", error)
      alert("Failed to create category")
    } finally {
      setLoading(false)
    }
  }

  // `data` from useQuery is the categories array directly
  const categories: Category[] = data || []

  return (
    <div style={{ padding: "20px" }}>
      <h2>Manage Categories</h2>

      {/* CREATE FORM */}
      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button onClick={handleCreate} disabled={loading}>
          {loading ? "Adding..." : "Add Category"}
        </button>
      </div>

      {/* LOADING STATE */}
      {isLoading && <p>Loading categories...</p>}

      {/* ERROR STATE */}
      {isError && <p>Failed to load categories</p>}

      {/* LIST */}
      <div>
        {categories.length > 0 ? (
          categories.map((cat: Category) => (
            <div
              key={cat._id}
              style={{
                border: "1px solid #ddd",
                padding: "10px",
                marginBottom: "10px",
              }}
            >
              <h4>{cat.name}</h4>
              <p>{cat.description}</p>
            </div>
          ))
        ) : (
          !isLoading && <p>No categories found</p>
        )}
      </div>
    </div>
  )
}

export default ManageCategories